import { getDb } from "@/db";
import { adminModels } from "@/db/adminModels";
import { adminContext } from "@/lib/admin-page";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminModelsIndex } from "@/views/admin/ModelsIndex";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.analysis-models.index" newAttemptsCount={newAttemptsCount}>
      <AdminModelsIndex view={view} models={await adminModels(getDb())} />
    </AdminFrame>
  );
}
