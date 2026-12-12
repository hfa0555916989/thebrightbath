import { getDb } from "@/db";
import { pendingRequests } from "@/db/consultantPanel";
import { panelContext } from "@/lib/consultant-page";
import { paymentsRequired } from "@/services/bookings";
import { runtimeContext } from "@/services/runtime";
import { ConsultantFrame } from "@/views/consultant/Frame";
import { ConsultantPendingRequests } from "@/views/consultant/PendingRequests";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, consultant, pendingCount } = await panelContext();
  const [pendingBookings, required] = await Promise.all([pendingRequests(getDb(), consultant.id, new Date()), paymentsRequired(runtimeContext())]);
  return (
    <ConsultantFrame view={view} title="طلبات الحجز المعلقة" active="consultant.pending-requests" pendingCount={pendingCount}>
      <ConsultantPendingRequests view={view} pendingBookings={pendingBookings} paymentsRequired={required} />
    </ConsultantFrame>
  );
}
