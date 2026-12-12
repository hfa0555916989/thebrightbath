import { getDb } from "@/db";
import { schedulesOf } from "@/db/consultantPanel";
import { panelContext } from "@/lib/consultant-page";
import { ConsultantFrame } from "@/views/consultant/Frame";
import { ConsultantSchedule } from "@/views/consultant/Schedule";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, consultant, pendingCount } = await panelContext();
  const schedules = await schedulesOf(getDb(), consultant.id);
  return (
    <ConsultantFrame view={view} title="إدارة المواعيد" active="consultant.schedule" pendingCount={pendingCount}>
      <ConsultantSchedule view={view} schedules={schedules} />
    </ConsultantFrame>
  );
}
