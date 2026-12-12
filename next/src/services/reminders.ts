import { sendDueReminders } from "@/db/reminders";
import { notifySafely } from "@/lib/notify";
import { loadParties, nowOf, type Ctx } from "./context";

/**
 * SessionReminderService::sendDue — 24 h and 1 h before each confirmed session, and when
 * the room opens. Each reminder is claimed with a conditional update first (db layer), so
 * overlapping cron runs send it once.
 */
export async function sendSessionReminders(ctx: Ctx): Promise<{ "24h": number; "1h": number; open: number }> {
  return sendDueReminders(ctx.db, nowOf(ctx), async ({ booking, kind, recipients }) => {
    const parties = await loadParties(ctx.db, booking.id);
    if (!parties) return;

    if (recipients.client) await notifySafely(ctx.notifier, { type: "session_reminder", bookingId: booking.id, to: parties.client.email, audience: "client", kind }, ctx.log);
    if (recipients.consultant) await notifySafely(ctx.notifier, { type: "session_reminder", bookingId: booking.id, to: parties.consultantEmail, audience: "consultant", kind }, ctx.log);
  });
}
