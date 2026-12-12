import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { AnalysisModelsIndex } from "@/views/public/AnalysisModelsIndex";
import { getDb } from "@/db";
import { activeModels } from "@/db/publicModels";
export const dynamic = "force-dynamic";

export default async function Page() {
  const [view, models] = await Promise.all([getView(), activeModels(getDb())]);
  return (
    <>
      <Seo title={"نماذج التحليل الوظيفي والكفاءات"} description={"استكشف مجموعة متنوعة من نماذج التحليل الوظيفي والكفاءات التفاعلية. أدوات عملية تساعدك في تقييم وتطوير مهاراتك المهنية."} />
      <AnalysisModelsIndex view={view} models={models} />
    </>
  );
}
