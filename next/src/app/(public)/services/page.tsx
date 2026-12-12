import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { Services } from "@/views/pages/Services";

export const dynamic = "force-dynamic";

export default async function Page() {
  const view = await getView();
  return (
    <>
      <Seo title={"خدماتنا - الطريق المشرق للتدريب والتطوير"} description={"تعرف على خدمات الطريق المشرق: اختبارات الميول المهنية، الإرشاد الوظيفي، برامج التدريب، والاستشارات المهنية"} keywords={"خدمات التدريب، الإرشاد المهني، اختبارات الميول، برامج تدريبية، استشارات مهنية"} />
      <Services view={view} />
    </>
  );
}
