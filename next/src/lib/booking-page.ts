import "server-only";
import { getDb } from "@/db";
import { bookingWithConsultant, type BookingView } from "@/db/consultations";
import { idParam, requireUser, ownedOrNotFound } from "@/lib/auth/guard";
import type { View } from "@/views/context";

/** Signed-in client + their own booking (someone else's booking is a 404). */
export async function clientBooking(rawId: string): Promise<{ view: View; booking: BookingView }> {
  const id = idParam(rawId);
  const view = await requireUser();
  const booking = ownedOrNotFound(await bookingWithConsultant(getDb(), id), view.user.id);
  return { view, booking };
}
