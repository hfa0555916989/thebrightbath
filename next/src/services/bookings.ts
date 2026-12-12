import { and, eq, inArray, sql } from "drizzle-orm";
import { findRefundableTransaction } from "@/db/payments";
import { isConsultantAvailable, newBookingNumber } from "@/db/bookings";
import { getSetting, setSettings } from "@/db/siteSettings";
import { bookings, consultants } from "@/db/schema";
import { canBeCancelled, STATUS_LABELS } from "@/lib/booking/domain";
import { notifySafely, type CancelEvent } from "@/lib/notify";
import { addMinutes, dateInZone, zonedDateTime } from "@/lib/time";
import { loadParties, nowOf, UserFacingError, type Ctx } from "./context";
import { refundBooking } from "./payments";

const logOf = (ctx: Ctx) => ctx.log ?? console;
const send = (ctx: Ctx, n: Parameters<typeof notifySafely>[1]) => notifySafely(ctx.notifier, n, logOf(ctx));

// ── Settings (BookingFlowService) ──────────────────────────────────────

export const PAYMENTS_REQUIRED_SETTING = "payments_required";
export const ADMIN_EMAIL_SETTING = "admin_notification_email";

export async function paymentsRequired(ctx: Ctx): Promise<boolean> {
  return (await getSetting(ctx.db, PAYMENTS_REQUIRED_SETTING, "1")) !== "0";
}

/** The setting, else SUPERVISOR_EMAIL, else nobody. */
export async function adminNotificationEmail(ctx: Ctx): Promise<string | null> {
  const configured = (await getSetting(ctx.db, ADMIN_EMAIL_SETTING)).trim();
  return configured || process.env.SUPERVISOR_EMAIL?.trim() || null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function saveBookingFlowSettings(ctx: Ctx, input: { paymentsRequired: boolean; adminNotificationEmail?: string | null }): Promise<string> {
  const email = (input.adminNotificationEmail ?? "").trim();
  if (email !== "" && (email.length > 255 || !EMAIL.test(email))) throw new UserFacingError("بريد إشعارات الإدارة غير صحيح", 422);

  await setSettings(ctx.db, { [PAYMENTS_REQUIRED_SETTING]: input.paymentsRequired ? "1" : "0", [ADMIN_EMAIL_SETTING]: email });
  return input.paymentsRequired
    ? "تم الحفظ: الحجوزات تتطلب الدفع بعد موافقة المستشار"
    : "تم الحفظ: الحجوزات تتأكد مباشرة بعد موافقة المستشار، بدون دفع";
}

// ── Requesting a booking (ConsultationController::book) ────────────────

export interface BookingRequest {
  userId: number;
  consultantId: number;
  bookingDate: string;
  startTime: string;
  duration: number;
  notes?: string | null;
}

export async function requestBooking(ctx: Ctx, input: BookingRequest): Promise<{ id: number }> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.bookingDate) || Number.isNaN(Date.parse(input.bookingDate))) throw new UserFacingError("تاريخ الحجز غير صحيح", 422);
  if (input.bookingDate < dateInZone(nowOf(ctx))) throw new UserFacingError("لا يمكن الحجز في تاريخ سابق", 422);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.startTime)) throw new UserFacingError("وقت البداية غير صحيح", 422);
  if (input.duration !== 30 && input.duration !== 60) throw new UserFacingError("مدة الجلسة غير صحيحة", 422);
  if ((input.notes ?? "").length > 500) throw new UserFacingError("الملاحظات طويلة جداً", 422);

  const [consultant] = await ctx.db.select().from(consultants).where(eq(consultants.id, input.consultantId));
  if (!consultant) throw new UserFacingError("المستشار غير موجود", 404);

  const endTime = addMinutes(zonedDateTime(input.bookingDate, input.startTime), input.duration);
  const end = new Intl.DateTimeFormat("en-GB", { timeZone: process.env.APP_TIMEZONE ?? "Asia/Riyadh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(endTime);
  const price = input.duration === 30 ? consultant.pricePer30Min : consultant.pricePer60Min;

  if (!(await isConsultantAvailable(ctx.db, consultant.id, input.bookingDate, input.startTime, end))) {
    throw new UserFacingError("هذا الموعد غير متاح، يرجى اختيار موعد آخر", 422);
  }

  const [booking] = await ctx.db
    .insert(bookings)
    .values({
      bookingNumber: newBookingNumber(),
      userId: input.userId,
      consultantId: consultant.id,
      bookingDate: input.bookingDate,
      startTime: input.startTime,
      endTime: end,
      durationMinutes: input.duration,
      price,
      status: "pending_approval",
      paymentStatus: "pending",
      clientNotes: input.notes || null,
    })
    .returning({ id: bookings.id });

  const parties = (await loadParties(ctx.db, booking!.id))!;
  await send(ctx, { type: "booking_approval_request", bookingId: booking!.id, to: parties.consultantEmail });
  const admin = await adminNotificationEmail(ctx);
  if (admin) await send(ctx, { type: "admin_booking_request", bookingId: booking!.id, to: admin });
  await send(ctx, { type: "booking_pending", bookingId: booking!.id, to: parties.client.email });

  return booking!;
}

// ── Consultant decisions ───────────────────────────────────────────────

async function ownedPendingBooking(ctx: Ctx, bookingId: number, consultantUserId: number) {
  const parties = await loadParties(ctx.db, bookingId);
  if (!parties || parties.consultantUser.id !== consultantUserId) throw new UserFacingError("غير مصرح", 403);
  if (parties.booking.status !== "pending_approval") throw new UserFacingError("لا يمكن تغيير حالة هذا الحجز");
  return parties;
}

/** Skip payment: confirm straight away. Returns false when the booking is not in a state to confirm. */
export async function confirmWithoutPayment(ctx: Ctx, bookingId: number): Promise<boolean> {
  const confirmed = await ctx.db.transaction(async (tx) => {
    const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for("update");
    if (!booking || !["pending_approval", "approved"].includes(booking.status) || booking.paymentStatus !== "pending") return false;

    await tx.update(bookings).set({ status: "confirmed", paymentStatus: "waived", confirmedAt: nowOf(ctx), consultantEarnings: "0", adminEarnings: "0" }).where(eq(bookings.id, bookingId));
    await tx.update(consultants).set({ totalSessions: sql`${consultants.totalSessions} + 1` }).where(eq(consultants.id, booking.consultantId));
    return true;
  });

  if (confirmed) {
    const parties = (await loadParties(ctx.db, bookingId))!;
    await send(ctx, { type: "booking_confirmation", bookingId, to: parties.client.email, audience: "client", withPayment: false });
    await send(ctx, { type: "booking_confirmation", bookingId, to: parties.consultantEmail, audience: "consultant", withPayment: false });
  }
  return confirmed;
}

export type ApproveOutcome = "approved" | "confirmed";

export async function approveBooking(ctx: Ctx, bookingId: number, consultantUserId: number): Promise<ApproveOutcome> {
  const parties = await ownedPendingBooking(ctx, bookingId, consultantUserId);

  if (!(await paymentsRequired(ctx))) {
    await confirmWithoutPayment(ctx, bookingId);
    return "confirmed";
  }

  await ctx.db.update(bookings).set({ status: "approved" }).where(and(eq(bookings.id, bookingId), eq(bookings.status, "pending_approval")));
  await send(ctx, { type: "booking_approval_response", bookingId, to: parties.client.email, approved: true });
  return "approved";
}

export async function rejectBooking(ctx: Ctx, bookingId: number, consultantUserId: number, reason?: string | null): Promise<void> {
  const parties = await ownedPendingBooking(ctx, bookingId, consultantUserId);

  await ctx.db.update(bookings).set({ status: "rejected", cancellationReason: reason || "رفض من قبل المستشار" }).where(eq(bookings.id, bookingId));
  await send(ctx, { type: "booking_approval_response", bookingId, to: parties.client.email, approved: false });
}

// ── Cancellation ───────────────────────────────────────────────────────

const REFUND_MESSAGES = {
  refunded: "تم إلغاء الحجز واسترداد المبلغ إلى بطاقتك. قد يستغرق ظهوره بضعة أيام حسب البنك.",
  processing: "تم إلغاء الحجز، وطلب الاسترداد قيد المعالجة لدى البنك.",
  failed: "تم إلغاء الحجز، وستتولى الإدارة استرداد المبلغ خلال أيام العمل.",
} as const;

async function notifyBothParties(ctx: Ctx, bookingId: number, event: CancelEvent): Promise<void> {
  const parties = await loadParties(ctx.db, bookingId);
  if (!parties) return;
  await send(ctx, { type: "booking_status_notice", bookingId, to: parties.client.email, audience: "client", event });
  await send(ctx, { type: "booking_status_notice", bookingId, to: parties.consultantEmail, audience: "consultant", event });
}

/** Client cancels; a paid booking is refunded through the bank. Returns the message to show. */
export async function cancelByClient(ctx: Ctx, bookingId: number, userId: number, ips: string[]): Promise<string> {
  const parties = await loadParties(ctx.db, bookingId);
  if (!parties || parties.booking.userId !== userId) throw new UserFacingError("غير مصرح", 403);
  if (!canBeCancelled(parties.booking, nowOf(ctx))) throw new UserFacingError("لا يمكن إلغاء هذا الحجز");

  await ctx.db.update(bookings).set({ status: "cancelled", cancelledAt: nowOf(ctx), cancellationReason: "إلغاء من قبل العميل" }).where(eq(bookings.id, bookingId));
  await send(ctx, { type: "booking_status_notice", bookingId, to: parties.consultantEmail, audience: "consultant", event: "cancelled_by_client" });

  if (parties.booking.paymentStatus !== "paid") return "تم إلغاء الحجز بنجاح";
  return REFUND_MESSAGES[await refundBooking(ctx, bookingId, "إلغاء من قبل العميل", ips)];
}

// ── Admin ──────────────────────────────────────────────────────────────

/** Admin changes a booking's status; cancelling / no-show tells both parties once. */
export async function adminUpdateStatus(ctx: Ctx, bookingId: number, status: string, consultantNotes?: string | null): Promise<void> {
  if (!(status in STATUS_LABELS)) throw new UserFacingError("حالة الحجز غير صحيحة", 422);

  const parties = await loadParties(ctx.db, bookingId);
  if (!parties) throw new UserFacingError("الحجز غير موجود", 404);
  const { booking } = parties;

  await ctx.db
    .update(bookings)
    .set({
      status: status as typeof booking.status,
      ...(consultantNotes !== undefined && { consultantNotes }),
      ...(status === "cancelled" && status !== booking.status && !booking.cancelledAt && { cancelledAt: nowOf(ctx), cancellationReason: booking.cancellationReason ?? "إلغاء من الإدارة" }),
    })
    .where(eq(bookings.id, bookingId));

  if (status !== booking.status && (status === "cancelled" || status === "no_show")) {
    await notifyBothParties(ctx, bookingId, status === "no_show" ? "no_show" : "cancelled_by_admin");
  }
}

/** Admin refunds a paid booking through the bank and cancels it. Returns the message to show. */
export async function adminRefund(ctx: Ctx, bookingId: number, ips: string[]): Promise<string> {
  const transaction = await findRefundableTransaction(ctx.db, bookingId);
  if (!transaction || transaction.status !== "success") throw new UserFacingError("لا يمكن استرداد هذه المعاملة");

  const result = await refundBooking(ctx, bookingId, "استرداد من الإدارة", ips);
  if (result === "failed") throw new UserFacingError("فشل الاسترداد عبر البوابة. راجع السجلات أو نفّذه من بوابة التاجر لدى البنك.");

  const cancelled = await ctx.db
    .update(bookings)
    .set({ status: "cancelled", cancelledAt: nowOf(ctx), cancellationReason: "إلغاء واسترداد من الإدارة" })
    .where(and(eq(bookings.id, bookingId), inArray(bookings.status, ["approved", "confirmed"])))
    .returning({ id: bookings.id });
  if (cancelled.length) await notifyBothParties(ctx, bookingId, "cancelled_by_admin");

  return result === "refunded" ? "تم استرداد المبلغ إلى بطاقة العميل وإلغاء الحجز" : "قبل البنك طلب الاسترداد وهو قيد المعالجة (مدى)، وتم إلغاء الحجز";
}

