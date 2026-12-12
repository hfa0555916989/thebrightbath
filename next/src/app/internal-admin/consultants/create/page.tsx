import { createConsultantAction } from "../../actions";
import { adminContext } from "@/lib/admin-page";
import { AdminConsultantCreate } from "@/views/admin/ConsultantCreate";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.consultants.create" newAttemptsCount={newAttemptsCount}>
      <AdminConsultantCreate view={view} createAction={createConsultantAction} />
    </AdminFrame>
  );
}
