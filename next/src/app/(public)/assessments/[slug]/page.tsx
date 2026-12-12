import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guard";
import { assessmentOf, questionsOf } from "@/lib/assessments/score";
import { Seo } from "@/views/Seo";
import { AssessmentShow } from "@/views/public/AssessmentShow";
import { submitAssessmentAction } from "../actions";
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const view = await requireUser();
  const config = assessmentOf(slug);
  if (!config) notFound();
  const questions = questionsOf(slug) as unknown as Record<string, string | undefined>[];
  return (
    <>
      <Seo />
      <AssessmentShow view={view} assessment={{ slug, name: config.name, description: config.description, duration: config.duration }} questions={questions} action={submitAssessmentAction.bind(null, slug)} />
    </>
  );
}
