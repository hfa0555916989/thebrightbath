import { redirect } from "next/navigation";
import { redirectFor } from "@/lib/booking-flow";
import { clientBooking } from "@/lib/booking-page";
import { paymentsRequired } from "@/services/bookings";
import { runtimeContext } from "@/services/runtime";
import { Seo } from "@/views/Seo";
import { WaitingApproval } from "@/views/consultations/WaitingApproval";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, booking } = await clientBooking((await params).id);
  const to = redirectFor("waiting-approval", booking);
  if (to) redirect(to);
  return (
    <>
      <Seo title="بانتظار موافقة المستشار" noindex />
      <WaitingApproval view={view} booking={booking} paymentsRequired={await paymentsRequired(runtimeContext())} />
    </>
  );
}
