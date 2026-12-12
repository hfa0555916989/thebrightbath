import { and, eq, lt, ne } from "drizzle-orm";
import { addMinutes } from "@/lib/time";
import { newToken, sha256 } from "@/lib/auth/token";
import type { Db } from "./index";
import { sessions, users } from "./schema";

export type UserRow = typeof users.$inferSelect;

/** "Remember me" sessions last 30 days; others 12 hours (Laravel: remember: true on code/social sign-in). */
export const SESSION_TTL_MINUTES = { remember: 30 * 24 * 60, short: 12 * 60 } as const;

export interface NewSession {
  userId: number;
  ip?: string | null;
  userAgent?: string | null;
  remember?: boolean;
}

/** Returns the cookie value; the database keeps only its hash. */
export async function createSession(db: Db, input: NewSession, now: Date = new Date()): Promise<{ token: string; expiresAt: Date }> {
  const token = newToken();
  const expiresAt = addMinutes(now, input.remember ? SESSION_TTL_MINUTES.remember : SESSION_TTL_MINUTES.short);

  await db.insert(sessions).values({
    id: sha256(token),
    userId: input.userId,
    ipAddress: input.ip ?? null,
    userAgent: input.userAgent?.slice(0, 255) ?? null,
    expiresAt,
    lastActiveAt: now,
  });

  return { token, expiresAt };
}

/** The signed-in user for a cookie value, or null (unknown, expired, or revoked). */
export async function getSessionUser(db: Db, token: string | undefined, now: Date = new Date()): Promise<UserRow | null> {
  if (!token) return null;

  const [row] = await db
    .select({ user: users, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.id, sha256(token)))
    .limit(1);

  return row && row.expiresAt > now ? row.user : null;
}

export async function destroySession(db: Db, token: string | undefined): Promise<void> {
  if (token) await db.delete(sessions).where(eq(sessions.id, sha256(token)));
}

/** Sign out everywhere, optionally keeping the current session (after a password change). */
export async function destroyUserSessions(db: Db, userId: number, exceptToken?: string): Promise<void> {
  await db.delete(sessions).where(and(eq(sessions.userId, userId), exceptToken ? ne(sessions.id, sha256(exceptToken)) : undefined));
}

export async function deleteExpiredSessions(db: Db, now: Date = new Date()): Promise<number> {
  return (await db.delete(sessions).where(lt(sessions.expiresAt, now)).returning({ id: sessions.id })).length;
}
