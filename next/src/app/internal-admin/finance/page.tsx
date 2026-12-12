import { getDb } from "@/db";
import { financeReport } from "@/db/adminFinance";
import { adminContext } from "@/lib/admin-page";
import { AdminFinanceIndex } from "@/views/admin/FinanceIndex";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  const report = await financeReport(getDb(), new Date());
  return (
    <AdminFrame view={view} active="admin.finance.index" newAttemptsCount={newAttemptsCount}>
      <AdminFinanceIndex view={view} report={report} />
    </AdminFrame>
  );
}
