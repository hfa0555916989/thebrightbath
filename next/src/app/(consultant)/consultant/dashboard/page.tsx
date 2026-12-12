import { getDb } from "@/db";
import { panelDashboard } from "@/db/consultantPanel";
import { panelContext } from "@/lib/consultant-page";
import { ConsultantDashboard } from "@/views/consultant/Dashboard";
import { ConsultantFrame } from "@/views/consultant/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, consultant, pendingCount } = await panelContext();
  const data = await panelDashboard(getDb(), consultant.id, new Date());
  return (
    <ConsultantFrame view={view} title="لوحة تحكم المستشار" active="consultant.dashboard" pendingCount={pendingCount}>
      <ConsultantDashboard view={view} consultant={consultant} data={data} />
    </ConsultantFrame>
  );
}
