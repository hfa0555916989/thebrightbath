import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { adminAssessmentOf, adminQuestions } from "@/db/adminAssessments";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminAssessmentQuestions } from "@/views/admin/AssessmentQuestions";
import { AdminFrame } from "@/views/admin/Frame";
import { saveQuestionsAction } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const id = idParam((await params).id);
  const db = getDb();
  const assessment = await adminAssessmentOf(db, id);
  if (!assessment) notFound();
  return (
    <AdminFrame view={view} active="admin.assessments.questions" newAttemptsCount={newAttemptsCount}>
      <AdminAssessmentQuestions view={view} assessment={assessment} questions={await adminQuestions(db, id)} saveAction={saveQuestionsAction.bind(null, id)} />
    </AdminFrame>
  );
}
