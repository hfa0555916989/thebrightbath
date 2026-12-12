import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { About } from "@/views/pages/About";
import { getDb } from "@/db";
import { activeContent } from "@/db/publicContent";
export const dynamic = "force-dynamic";

export default async function Page() {
  const [view, teamItems] = await Promise.all([getView(), activeContent(getDb(), "team", "about")]);
  return (
    <>
      <Seo title={"من نحن - الطريق المشرق للتدريب والتطوير"} description={"تعرف على الطريق المشرق للتدريب والتطوير - رواد في الإرشاد المهني واختبارات الميول المهنية"} />
      <About view={view} teamItems={teamItems} />
    </>
  );
}
