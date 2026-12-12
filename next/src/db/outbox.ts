import { and, eq, lt, lte, sql } from "drizzle-orm";
import { addMinutes } from "@/lib/time";
import type { Db } from "./index";
import { emailOutbox } from "./schema";

export type OutboxRow = typeof emailOutbox.$inferSelect;

export const MAX_ATTEMPTS = 5;
/** minutes to wait after the 1st, 2nd, … failed attempt */
export const BACKOFF_MINUTES = [1, 5, 15, 60, 240] as const;

export async function enqueueEmail(db: Db, email: { type: string; to: string; subject: string; html: string; attachments: OutboxRow["attachments"] }, now: Date): Promise<number> {
  const [row] = await db
    .insert(emailOutbox)
    .values({ type: email.type, toEmail: email.to, subject: email.subject, html: email.html, attachments: email.attachments, nextAttemptAt: now })
    .returning({ id: emailOutbox.id });
  return row!.id;
}

/**
 * Take the emails that are due. Each is claimed by pushing its next attempt into the
 * future in one conditional update, so two overlapping runs never take the same one.
 */
export async function claimDue(db: Db, now: Date, limit = 20): Promise<OutboxRow[]> {
  const due = await db
    .select({ id: emailOutbox.id })
    .from(emailOutbox)
    .where(and(eq(emailOutbox.status, "pending"), lte(emailOutbox.nextAttemptAt, now)))
    .orderBy(emailOutbox.id)
    .limit(limit);

  const claimed: OutboxRow[] = [];
  for (const { id } of due) {
    const [row] = await db
      .update(emailOutbox)
      .set({ attempts: sql`${emailOutbox.attempts} + 1`, nextAttemptAt: addMinutes(now, 10) })
      .where(and(eq(emailOutbox.id, id), eq(emailOutbox.status, "pending"), lte(emailOutbox.nextAttemptAt, now)))
      .returning();
    if (row) claimed.push(row);
  }
  return claimed;
}

export async function markSent(db: Db, id: number, now: Date): Promise<void> {
  await db.update(emailOutbox).set({ status: "sent", sentAt: now, lastError: null }).where(eq(emailOutbox.id, id));
}

/** Retry later with growing delays, and give up after MAX_ATTEMPTS. */
export async function markFailed(db: Db, row: OutboxRow, error: string, now: Date): Promise<"retry" | "failed"> {
  const giveUp = row.attempts >= MAX_ATTEMPTS;
  await db
    .update(emailOutbox)
    .set({ status: giveUp ? "failed" : "pending", lastError: error.slice(0, 1000), nextAttemptAt: addMinutes(now, BACKOFF_MINUTES[Math.min(row.attempts, BACKOFF_MINUTES.length) - 1]!) })
    .where(eq(emailOutbox.id, row.id));
  return giveUp ? "failed" : "retry";
}

/** Delivered emails are kept for a month (to answer "did it send?"), then dropped. */
export async function deleteOldSentEmails(db: Db, now: Date, keepDays = 30): Promise<number> {
  return (await db.delete(emailOutbox).where(and(eq(emailOutbox.status, "sent"), lt(emailOutbox.sentAt, addMinutes(now, -keepDays * 24 * 60)))).returning({ id: emailOutbox.id })).length;
}
