/**
 * Everything the app tells people by email (Laravel's Mailables). Phase 4 only needs the
 * port: services say *what* happened, the Resend implementation (phase 6) renders it.
 * A failing notification must never undo a payment or a booking change.
 */
export type CancelEvent = "cancelled_by_client" | "cancelled_by_admin" | "no_show";

export type Notification =
  | { type: "booking_approval_request"; bookingId: number; to: string }
  | { type: "admin_booking_request"; bookingId: number; to: string }
  | { type: "booking_pending"; bookingId: number; to: string }
  | { type: "booking_approval_response"; bookingId: number; to: string; approved: boolean }
  | { type: "booking_confirmation"; bookingId: number; to: string; audience: "client" | "consultant"; withPayment: boolean }
  | { type: "invoice"; bookingId: number; to: string }
  | { type: "consultant_earnings"; bookingId: number; to: string }
  | { type: "session_reminder"; bookingId: number; to: string; audience: "client" | "consultant"; kind: "open" | "1h" | "24h" }
  | { type: "welcome"; to: string; name: string; email: string; verificationUrl: string }
  | { type: "password_reset"; to: string; name: string; email: string; resetUrl: string }
  | { type: "login_code"; to: string; code: string; minutes: number }
  | { type: "participant_joined"; bookingId: number; to: string; audience: "client" | "consultant" }
  | { type: "booking_status_notice"; bookingId: number; to: string; audience: "client" | "consultant"; event: CancelEvent };

export interface Notifier {
  send(notification: Notification): Promise<void>;
}

/** Sends, but logs instead of throwing. */
export async function notifySafely(notifier: Notifier, notification: Notification, log: Pick<Console, "error"> = console): Promise<void> {
  try {
    await notifier.send(notification);
  } catch (error) {
    log.error("Notification failed", { type: notification.type, bookingId: "bookingId" in notification ? notification.bookingId : null, error: String(error) });
  }
}
