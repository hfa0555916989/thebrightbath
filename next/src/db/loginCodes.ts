import { and, desc, eq, gt, isNull, lt, sql } from "drizzle-orm";
import { addMinutes } from "@/lib/time";
import { CODE_TTL_MINUTES, MAX_ATTEMPTS, codeMatches, generateCode, hashCode, normalizeEmail } from "@/lib/auth/login-code";
import type { Db } from "./index";
import { loginCodes } from "./schema";

/**
 * Issue a new code for an address. Older unused codes are burned, so only the newest
 * works. Returns the plain code for the email: only its keyed hash is stored.
 */
export async function issueLoginCode(db: Db, email: string, ip: string | null, key: Buffer, now: Date = new Date()): Promise<string> {
  const address = normalizeEmail(email);
  const code = generateCode();

  await db.transaction(async (tx) => {
    await tx.update(loginCodes).set({ consumedAt: now }).where(and(eq(loginCodes.email, address), isNull(loginCodes.consumedAt)));
    await tx.insert(loginCodes).values({
      email: address,
      codeHash: hashCode(address, code, key),
      ipAddress: ip,
      expiresAt: addMinutes(now, CODE_TTL_MINUTES),
    });
  });

  return code;
}

/**
 * Check a code. True at most once per code: a wrong guess counts an attempt, five burn
 * the code, and a correct one is consumed with a conditional update so two simultaneous
 * submissions can't both succeed.
 */
export async function consumeLoginCode(db: Db, email: string, code: string, key: Buffer, now: Date = new Date()): Promise<boolean> {
  const address = normalizeEmail(email);

  const [record] = await db
    .select()
    .from(loginCodes)
    .where(and(eq(loginCodes.email, address), isNull(loginCodes.consumedAt), gt(loginCodes.expiresAt, now)))
    .orderBy(desc(loginCodes.id))
    .limit(1);

  if (!record || record.attempts >= MAX_ATTEMPTS) return false;

  if (!codeMatches(address, code, record.codeHash, key)) {
    await db
      .update(loginCodes)
      .set({ attempts: sql`${loginCodes.attempts} + 1` })
      .where(eq(loginCodes.id, record.id));
    return false;
  }

  const consumed = await db
    .update(loginCodes)
    .set({ consumedAt: now })
    .where(and(eq(loginCodes.id, record.id), isNull(loginCodes.consumedAt)))
    .returning({ id: loginCodes.id });

  return consumed.length === 1;
}

export async function deleteOldLoginCodes(db: Db, now: Date = new Date()): Promise<number> {
  return (await db.delete(loginCodes).where(lt(loginCodes.expiresAt, addMinutes(now, -24 * 60))).returning({ id: loginCodes.id })).length;
}
