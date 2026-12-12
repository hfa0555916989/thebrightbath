import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getNeoleapSettings, canTakePayments } from "@/db/paymentSettings";
import { redirectFor } from "@/lib/booking-flow";
import { clientBooking } from "@/lib/booking-page";
import { runtimeContext } from "@/services/runtime";
import { Seo } from "@/views/Seo";
import { BookingPayment } from "@/views/consultations/Payment";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, booking } = await clientBooking((await params).id);
  const to = redirectFor("payment", booking);
  if (to) redirect(to);
  const ctx = runtimeContext();
  const gatewayConfigured = canTakePayments(await getNeoleapSettings(ctx.db, ctx.key));
  return (
    <>
      <Seo title="إتمام الدفع" noindex />
      <BookingPayment view={view} booking={booking} gatewayConfigured={gatewayConfigured} />
    </>
  );
}
