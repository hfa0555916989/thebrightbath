import type { BookingView } from "@/db/consultations";
import { routePath } from "@/lib/routes";
import { withNotice } from "@/views/notices";

/**
 * Where the booking pages send a client whose booking is in another step
 * (ConsultationController::waitingApproval / payment). null = stay on this page.
 */
export function redirectFor(page: "waiting-approval" | "payment", booking: Pick<BookingView, "id" | "status" | "payment_status">): string | null {
  const to = (name: "consultations.payment" | "consultations.confirmation" | "consultations.waiting-approval") => routePath(name, { booking: booking.id });
  if (page === "waiting-approval") {
    if (booking.status === "approved") return to("consultations.payment");
    if (booking.status === "confirmed") return to("consultations.confirmation");
    return null;
  }
  if (booking.payment_status === "paid") return to("consultations.confirmation");
  if (booking.status === "pending_approval") return withNotice(to("consultations.waiting-approval"), "booking_wait_for_approval");
  if (booking.status === "rejected") return withNotice(routePath("consultations.index"), "booking_rejected");
  return null;
}
