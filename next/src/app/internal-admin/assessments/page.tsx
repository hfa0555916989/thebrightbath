import { getDb } from "@/db";
import { adminAssessments } from "@/db/adminAssessments";
import { adminContext } from "@/lib/admin-page";
import { AdminAssessmentsIndex } from "@/views/admin/AssessmentsIndex";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.assessments.index" newAttemptsCount={newAttemptsCount}>
      <AdminAssessmentsIndex view={view} assessments={await adminAssessments(getDb())} />
    </AdminFrame>
  );
}
