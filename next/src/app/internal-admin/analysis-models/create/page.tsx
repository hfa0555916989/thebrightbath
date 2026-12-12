import { adminContext } from "@/lib/admin-page";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminModelCreate } from "@/views/admin/ModelCreate";
import { createModelAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.analysis-models.create" newAttemptsCount={newAttemptsCount}>
      <AdminModelCreate view={view} action={createModelAction} />
    </AdminFrame>
  );
}
