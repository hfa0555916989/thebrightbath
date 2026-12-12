import { and, between, eq, isNull, or } from "drizzle-orm";
import { planReminder, reminderRecipients, type ReminderColumn, type ReminderKind } from "@/lib/booking/reminders";
import { addMinutes, dateInZone } from "@/lib/time";
import { claimReminder, type ReminderColumn as DbColumn } from "./bookings";
import type { Db } from "./index";
import { bookings } from "./schema";

export type BookingRow = typeof bookings.$inferSelect;

const DB_COLUMN: Record<ReminderColumn, DbColumn> = {
  room_open_sent_at: "roomOpenSentAt",
  reminder_1h_sent_at: "reminder1hSentAt",
  reminder_24h_sent_at: "reminder24hSentAt",
};

export interface DueReminder {
  booking: BookingRow;
  kind: ReminderKind;
  /** Who should get the email (whoever is already in the room needs no "room is open" mail). */
  recipients: { client: boolean; consultant: boolean };
}

/**
 * Port of SessionReminderService::sendDue. Each reminder is claimed with a conditional
 * update first, so overlapping scheduler runs send it once; `send` does the emailing.
 * Returns how many reminders went out per kind.
 */
export async function sendDueReminders(
  db: Db,
  now: Date,
  send: (reminder: DueReminder) => Promise<void>,
): Promise<Record<ReminderKind, number>> {
  const sent: Record<ReminderKind, number> = { "24h": 0, "1h": 0, open: 0 };

  const candidates = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.status, "confirmed"),
        between(bookings.bookingDate, dateInZone(addMinutes(now, -24 * 60)), dateInZone(addMinutes(now, 2 * 24 * 60))),
        or(isNull(bookings.reminder24hSentAt), isNull(bookings.reminder1hSentAt), isNull(bookings.roomOpenSentAt)),
      ),
    );

  for (const booking of candidates) {
    const plan = planReminder(
      {
        bookingDate: booking.bookingDate,
        startTime: booking.startTime,
        endTime: booking.endTime,
        room_open_sent_at: booking.roomOpenSentAt,
        reminder_1h_sent_at: booking.reminder1hSentAt,
        reminder_24h_sent_at: booking.reminder24hSentAt,
        confirmedAt: booking.paidAt ?? booking.confirmedAt,
      },
      now,
    );
    if (!plan) continue;

    const [primary, ...rest] = plan.claim;
    if (!(await claimReminder(db, booking.id, DB_COLUMN[primary!], now))) continue;
    for (const column of rest) await claimReminder(db, booking.id, DB_COLUMN[column], now);

    if (!plan.send) continue;

    // Fresh read: someone may have joined since the candidates were loaded.
    const [fresh] = await db.select().from(bookings).where(eq(bookings.id, booking.id));
    await send({
      booking: fresh ?? booking,
      kind: plan.send,
      recipients: reminderRecipients(plan.send, {
        client: Boolean(fresh?.clientJoinedAt),
        consultant: Boolean(fresh?.consultantJoinedAt),
      }),
    });
    sent[plan.send]++;
  }

  return sent;
}
