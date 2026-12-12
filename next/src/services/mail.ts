import { effectiveCommissionRate } from "@/db/commission";
import { desc, eq } from "drizzle-orm";
import { claimDue, enqueueEmail, markFailed, markSent } from "@/db/outbox";
import { getSetting } from "@/db/siteSettings";
import { payments } from "@/db/schema";
import { sendViaResend, type MailConfig } from "@/lib/email/resend";
import { renderEmail, type BookingView, type InvoiceView, type RenderContext } from "@/lib/email/render";
import { sessionEndsAt, sessionStartsAt } from "@/lib/booking/domain";
import type { Notification, Notifier } from "@/lib/notify";
import { loadParties, nowOf, type Ctx } from "./context";

/** Loads what the template needs; the template itself is pure. */
export async function buildRenderContext(ctx: Ctx, n: Notification): Promise<RenderContext> {
  const now = nowOf(ctx);
  if (!("bookingId" in n)) return { now };

  const parties = await loadParties(ctx.db, n.bookingId);
  if (!parties) throw new Error(`Booking ${n.bookingId} not found for ${n.type} email`);
  const { booking, client, consultant, consultantUser } = parties;

  const view: BookingView = {
    id: booking.id,
    number: booking.bookingNumber,
    bookingDate: booking.bookingDate,
    startTime: booking.startTime,
    endTime: booking.endTime,
    duration: booking.durationMinutes,
    price: Number(booking.price),
    clientNotes: booking.clientNotes,
    cancellationReason: booking.cancellationReason,
    startsAt: sessionStartsAt(booking),
    endsAt: sessionEndsAt(booking),
    clientName: client.name,
    clientEmail: client.email,
    consultantName: consultantUser.name,
    consultantSpecialization: consultant.specializationAr || consultant.specialization,
    commissionRate: await effectiveCommissionRate(ctx.db, consultant.commissionRate),
    consultantEarnings: Number(booking.consultantEarnings),
  };

  let invoice: InvoiceView | undefined;
  if (n.type === "invoice") {
    const [payment] = await ctx.db.select().from(payments).where(eq(payments.bookingId, booking.id)).orderBy(desc(payments.id)).limit(1);
    if (!payment) throw new Error(`Booking ${booking.id} has no payment for the invoice email`);
    invoice = { id: payment.id, amount: Number(payment.amount), paymentMethod: payment.paymentMethod, createdAt: payment.createdAt };
  }

  const paymentsRequired = n.type === "booking_approval_request" || n.type === "booking_pending" ? (await getSetting(ctx.db, "payments_required", "1")) !== "0" : undefined;
  return { booking: view, invoice, paymentsRequired, now };
}

/** Renders and stores the email; delivery happens right after, or from the cron job. */
export class OutboxNotifier implements Notifier {
  constructor(
    private readonly ctx: Ctx,
    /** called after each enqueue (production: deliver in the background) */
    private readonly afterEnqueue: () => void = () => {},
  ) {}

  async send(n: Notification): Promise<void> {
    const rendered = renderEmail(n, await buildRenderContext(this.ctx, n));
    await enqueueEmail(this.ctx.db, { type: n.type, to: n.to, ...rendered }, nowOf(this.ctx));
    this.afterEnqueue();
  }
}

/** Send what is due; returns how many went out. Failures stay queued with a growing delay. */
export async function deliverPending(ctx: Ctx, config: MailConfig): Promise<{ sent: number; failed: number }> {
  const now = nowOf(ctx);
  const log = ctx.log ?? console;
  let sent = 0;
  let failed = 0;

  for (const row of await claimDue(ctx.db, now)) {
    try {
      await sendViaResend(config, { id: row.id, to: row.toEmail, subject: row.subject, html: row.html, attachments: row.attachments }, ctx.fetch);
      await markSent(ctx.db, row.id, now);
      sent++;
    } catch (error) {
      failed++;
      const outcome = await markFailed(ctx.db, row, String(error), now);
      log.error(outcome === "failed" ? "Email gave up" : "Email delivery failed, will retry", { id: row.id, type: row.type, error: String(error) });
    }
  }

  return { sent, failed };
}
