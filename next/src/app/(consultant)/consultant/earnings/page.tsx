import { getDb } from "@/db";
import { earningsOf } from "@/db/consultantPanel";
import { panelContext } from "@/lib/consultant-page";
import { ConsultantEarnings } from "@/views/consultant/Earnings";
import { ConsultantFrame } from "@/views/consultant/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, consultant, pendingCount } = await panelContext();
  const { totalEarnings, recentPayments } = await earningsOf(getDb(), consultant.id, new Date());
  return (
    <ConsultantFrame view={view} title="تقرير الأرباح" active="consultant.earnings" pendingCount={pendingCount}>
      <ConsultantEarnings view={view} consultant={consultant} totalEarnings={totalEarnings} recentPayments={recentPayments} />
    </ConsultantFrame>
  );
}
