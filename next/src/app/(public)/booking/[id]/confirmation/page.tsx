import { clientBooking } from "@/lib/booking-page";
import { Seo } from "@/views/Seo";
import { Confirmation } from "@/views/consultations/Confirmation";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, booking } = await clientBooking((await params).id);
  return (
    <>
      <Seo title="تم تأكيد الحجز" noindex />
      <Confirmation view={view} booking={booking} />
    </>
  );
}
