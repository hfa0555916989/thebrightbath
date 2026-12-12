import { notFound } from "next/navigation";
import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { AnalysisModelShow } from "@/views/public/AnalysisModelShow";
import { getDb } from "@/db";
import { activeModelBySlug, incrementViews } from "@/db/publicModels";
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ model: string }> }) {
  const db = getDb();
  const model = await activeModelBySlug(db, decodeURIComponent((await params).model));
  if (!model) notFound();
  await incrementViews(db, model.id);
  const view = await getView();
  return (
    <>
      <Seo title={`${model.name} - نماذج التحليل الوظيفي`} description={model.description ?? "نموذج تفاعلي للتحليل الوظيفي والكفاءات من الطريق المشرق للتدريب والتطوير"} />
      <AnalysisModelShow view={view} model={model} />
    </>
  );
}
