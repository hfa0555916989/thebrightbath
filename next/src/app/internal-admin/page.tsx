import { getDb } from "@/db";
import { adminDashboard } from "@/db/admin";
import { adminContext } from "@/lib/admin-page";
import { AdminDashboard } from "@/views/admin/Dashboard";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  const now = new Date();
  const data = await adminDashboard(getDb(), now);
  return (
    <AdminFrame view={view} active="admin.dashboard" newAttemptsCount={newAttemptsCount} now={now}>
      <AdminDashboard view={view} data={data} now={now} />
    </AdminFrame>
  );
}
