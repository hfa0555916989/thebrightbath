import { adminContext } from "@/lib/admin-page";
import { AdminAssessmentCreate } from "@/views/admin/AssessmentCreate";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

// The form on this page is switched off in the old design too (new assessments are built by the developers).
export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.assessments.create" newAttemptsCount={newAttemptsCount}>
      <AdminAssessmentCreate view={view} />
    </AdminFrame>
  );
}
