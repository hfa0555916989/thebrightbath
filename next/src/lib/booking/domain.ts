import { addMinutes, zonedDateTime } from "@/lib/time";

export const STATUS_LABELS: Record<string, string> = {
  pending_approval: "بانتظار موافقة المستشار",
  approved: "تمت الموافقة - بانتظار الدفع",
  pending: "في الانتظار",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي",
  rejected: "مرفوض",
  no_show: "لم يحضر",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "في انتظار الدفع",
  paid: "مدفوع",
  refunded: "مسترد",
  failed: "فشل",
  waived: "بدون دفع",
};

export const statusLabel = (status: string) => STATUS_LABELS[status] ?? status;
export const paymentStatusLabel = (status: string) => PAYMENT_STATUS_LABELS[status] ?? status;

/** The session room opens this many minutes before the start time... */
export const JOIN_OPENS_MINUTES_BEFORE = 10;
/** ...and closes this many minutes after the scheduled end (overrun margin). */
export const JOIN_CLOSES_MINUTES_AFTER = 30;
/** A booking can be cancelled up to this long before it starts. */
export const CANCEL_DEADLINE_MINUTES = 120;

export interface BookingSchedule {
  /** "YYYY-MM-DD" */
  bookingDate: string;
  /** "HH:MM" or "HH:MM:SS" */
  startTime: string;
  endTime: string;
}

export const sessionStartsAt = (b: BookingSchedule): Date => zonedDateTime(b.bookingDate, b.startTime);

export function sessionEndsAt(b: BookingSchedule): Date {
  const end = zonedDateTime(b.bookingDate, b.endTime);
  const start = sessionStartsAt(b);
  // A session crossing midnight ends the next day.
  return end.getTime() <= start.getTime() ? addMinutes(end, 24 * 60) : end;
}

export const joinOpensAt = (b: BookingSchedule): Date => addMinutes(sessionStartsAt(b), -JOIN_OPENS_MINUTES_BEFORE);

export const joinClosesAt = (b: BookingSchedule): Date => addMinutes(sessionEndsAt(b), JOIN_CLOSES_MINUTES_AFTER);

/** The room is open now (from joinOpensAt() to joinClosesAt(), both inclusive). */
export function isJoinWindowOpen(b: BookingSchedule, now: Date): boolean {
  return now >= joinOpensAt(b) && now <= joinClosesAt(b);
}

export interface JoinState extends BookingSchedule {
  status: string;
  clientJoinedAt: Date | null;
  consultantJoinedAt: Date | null;
}

/** The other party is already in the session room ("X is waiting for you" badge). */
export function otherPartyInSession(b: JoinState, viewerIsConsultant: boolean, now: Date): boolean {
  const joinedAt = viewerIsConsultant ? b.clientJoinedAt : b.consultantJoinedAt;
  return b.status === "confirmed" && joinedAt !== null && isJoinWindowOpen(b, now);
}

export function canBeCancelled(b: BookingSchedule & { status: string }, now: Date): boolean {
  if (["cancelled", "completed", "no_show"].includes(b.status)) return false;

  return now.getTime() < addMinutes(sessionStartsAt(b), -CANCEL_DEADLINE_MINUTES).getTime();
}

/** Round half away from zero to 2 decimals (PHP round()). */
export const round2 = (value: number): number => Math.sign(value) * Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;

export const DEFAULT_COMMISSION_RATE = 20;

export function splitEarnings(price: number, commissionRate: number | null | undefined) {
  const rate = commissionRate ?? DEFAULT_COMMISSION_RATE;
  const consultantEarnings = round2(price * (1 - rate / 100));

  return { consultantEarnings, adminEarnings: round2(price - consultantEarnings) };
}

export type PaymentConfirmation = "already_paid" | "record_only" | "confirm";

/**
 * What a verified, captured payment does to a booking — the only path to
 * "paid + confirmed" (Laravel: BookingPaymentService::confirm).
 *  - already_paid: the gateway retried a callback we already handled.
 *  - record_only: money arrived for a booking no longer awaiting payment
 *    (e.g. cancelled meanwhile): record it, don't confirm, flag for manual refund.
 *  - confirm: approved booking → confirmed + paid.
 */
export function paymentConfirmation(booking: { status: string; paymentStatus: string }): PaymentConfirmation {
  if (booking.paymentStatus === "paid") return "already_paid";
  return booking.status === "approved" ? "confirm" : "record_only";
}
