import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { adminAssessmentOf } from "@/db/adminAssessments";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminAssessmentEdit } from "@/views/admin/AssessmentEdit";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const assessment = await adminAssessmentOf(getDb(), idParam((await params).id));
  if (!assessment) notFound();
  return (
    <AdminFrame view={view} active="admin.assessments.edit" newAttemptsCount={newAttemptsCount}>
      <AdminAssessmentEdit view={view} assessment={assessment} />
    </AdminFrame>
  );
}
