import { addMinutes, minutesBetween } from "@/lib/time";
import { joinOpensAt, sessionStartsAt, type BookingSchedule } from "./domain";

export type ReminderKind = "open" | "1h" | "24h";
export type ReminderColumn = "room_open_sent_at" | "reminder_1h_sent_at" | "reminder_24h_sent_at";

const COLUMN: Record<ReminderKind, ReminderColumn> = {
  open: "room_open_sent_at",
  "1h": "reminder_1h_sent_at",
  "24h": "reminder_24h_sent_at",
};

/** Just-confirmed sessions already got their confirmation email: a 24h reminder would be noise. */
export const SKIP_24H_IF_PAID_WITHIN_MINUTES = 120;
/** 1 hour before, with a few minutes of slack for the scheduler interval. */
const ONE_HOUR_SLACK_MINUTES = 65;

export interface ReminderState extends BookingSchedule {
  room_open_sent_at: Date | null;
  reminder_1h_sent_at: Date | null;
  reminder_24h_sent_at: Date | null;
  /** paid_at ?? confirmed_at */
  confirmedAt: Date | null;
}

export interface ReminderPlan {
  /**
   * Columns to stamp. The first must be claimed with a conditional update
   * (`WHERE col IS NULL`): if another run got there first, send nothing. The rest
   * are best-effort, so a missed reminder never fires after a later one.
   */
  claim: ReminderColumn[];
  /** Email to send once the first claim succeeds; null when the claim only consumes the slot. */
  send: ReminderKind | null;
}

/**
 * Which reminder, if any, is due for a confirmed session right now.
 * Mirrors SessionReminderService::sendDue's per-booking logic.
 */
export function planReminder(b: ReminderState, now: Date): ReminderPlan | null {
  const startsAt = sessionStartsAt(b);

  // The room is open (until the start time): one "join now" email replaces any reminder not sent yet.
  if (now >= joinOpensAt(b)) {
    if (now < startsAt && b.room_open_sent_at === null) {
      return { claim: [COLUMN.open, COLUMN["1h"], COLUMN["24h"]], send: "open" };
    }
    return null;
  }

  if (startsAt <= now) return null;

  const minutesLeft = minutesBetween(now, startsAt);

  if (minutesLeft <= ONE_HOUR_SLACK_MINUTES && b.reminder_1h_sent_at === null) {
    return { claim: [COLUMN["1h"], COLUMN["24h"]], send: "1h" };
  }

  if (minutesLeft <= 24 * 60 && minutesLeft > ONE_HOUR_SLACK_MINUTES && b.reminder_24h_sent_at === null) {
    const recentlyConfirmed =
      b.confirmedAt !== null && b.confirmedAt > addMinutes(now, -SKIP_24H_IF_PAID_WITHIN_MINUTES);
    return { claim: [COLUMN["24h"]], send: recentlyConfirmed ? null : "24h" };
  }

  return null;
}

/** Whoever is already in the room needs no "room is open" email. */
export function reminderRecipients(
  kind: ReminderKind,
  joined: { client: boolean; consultant: boolean },
): { client: boolean; consultant: boolean } {
  return kind === "open" ? { client: !joined.client, consultant: !joined.consultant } : { client: true, consultant: true };
}
