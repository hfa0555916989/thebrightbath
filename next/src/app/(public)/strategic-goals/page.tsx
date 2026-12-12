import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { StrategicGoals } from "@/views/pages/StrategicGoals";
import { getDb } from "@/db";
import { activeContent } from "@/db/publicContent";
export const dynamic = "force-dynamic";

export default async function Page() {
  const [view, goals] = await Promise.all([getView(), activeContent(getDb(), "goal", "global")]);
  return (
    <>
      <Seo title={"الأهداف الاستراتيجية - الطريق المشرق للتدريب والتطوير"} description={"تعرف على الأهداف الاستراتيجية للطريق المشرق للتدريب والتطوير"} keywords={"الأهداف الاستراتيجية، التدريب، التطوير، الإرشاد المهني"} />
      <StrategicGoals view={view} goals={goals} />
    </>
  );
}
