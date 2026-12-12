import { getDb } from "@/db";
import { dashboardFor } from "@/db/client";
import { requireUser } from "@/lib/auth/guard";
import { Seo } from "@/views/Seo";
import { ClientDashboard } from "@/views/client/Dashboard";

export const dynamic = "force-dynamic";

export default async function Page() {
  const view = await requireUser();
  const dashboard = await dashboardFor(getDb(), view.user.id, new Date());
  return (
    <>
      <Seo title="لوحة التحكم" noindex />
      <ClientDashboard view={view} dashboard={dashboard} />
    </>
  );
}
