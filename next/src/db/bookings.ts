import { randomBytes } from "node:crypto";
import { and, between, eq, gte, inArray, isNull, lte, or, sql } from "drizzle-orm";
import type { Db } from "./index";
import { bookings, consultantSchedules } from "./schema";

/** Statuses that hold a time slot (Booking::upcoming / Consultant::isAvailableAt). */
export const SLOT_HOLDING_STATUSES = ["pending", "pending_approval", "approved", "confirmed"] as const;

/** "BK-" + 13 upper-case hex digits, like Laravel's 'BK-'.strtoupper(uniqid()). */
export const newBookingNumber = (): string => "BK-" + randomBytes(7).toString("hex").slice(0, 13).toUpperCase();

/** 0 = Sunday … 6 = Saturday for a "YYYY-MM-DD" date (PHP date('w')). */
export const dayOfWeek = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay();

/**
 * Is the consultant free at that date and time? Port of Consultant::isAvailableAt:
 * an available schedule row must cover the whole slot, and no active booking may
 * overlap it. Like the original, boundaries are inclusive: a session that starts
 * exactly when another ends counts as a conflict.
 */
export async function isConsultantAvailable(
  db: Db,
  consultantId: number,
  date: string,
  startTime: string,
  endTime: string,
): Promise<boolean> {
  const [schedule] = await db
    .select({ id: consultantSchedules.id })
    .from(consultantSchedules)
    .where(
      and(
        eq(consultantSchedules.consultantId, consultantId),
        eq(consultantSchedules.dayOfWeek, dayOfWeek(date)),
        eq(consultantSchedules.isAvailable, true),
        lte(consultantSchedules.startTime, startTime),
        gte(consultantSchedules.endTime, endTime),
      ),
    )
    .limit(1);
  if (!schedule) return false;

  const [conflict] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.consultantId, consultantId),
        eq(bookings.bookingDate, date),
        inArray(bookings.status, [...SLOT_HOLDING_STATUSES]),
        or(
          between(bookings.startTime, startTime, endTime),
          between(bookings.endTime, startTime, endTime),
          and(lte(bookings.startTime, startTime), gte(bookings.endTime, endTime)),
        ),
      ),
    )
    .limit(1);

  return !conflict;
}

export type ReminderColumn = "roomOpenSentAt" | "reminder1hSentAt" | "reminder24hSentAt";

/**
 * Stamp a reminder column only if nobody has yet: true for exactly one of several
 * overlapping scheduler runs, so each reminder goes out once.
 */
export async function claimReminder(db: Db, bookingId: number, column: ReminderColumn, now: Date): Promise<boolean> {
  const claimed = await db
    .update(bookings)
    .set({ [column]: now })
    .where(and(eq(bookings.id, bookingId), isNull(bookings[column])))
    .returning({ id: bookings.id });

  return claimed.length === 1;
}

export { sql };
