import { saveCommissionAction } from "../../actions";
import { getDb } from "@/db";
import { platformCommissionRate } from "@/db/commission";
import { adminContext } from "@/lib/admin-page";
import { AdminFinanceSettings } from "@/views/admin/FinanceSettings";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.finance.settings" newAttemptsCount={newAttemptsCount}>
      <AdminFinanceSettings view={view} commissionRate={await platformCommissionRate(getDb())} saveAction={saveCommissionAction} />
    </AdminFrame>
  );
}
