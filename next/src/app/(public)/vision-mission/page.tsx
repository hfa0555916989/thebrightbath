import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { VisionMission } from "@/views/pages/VisionMission";

export const dynamic = "force-dynamic";

export default async function Page() {
  const view = await getView();
  return (
    <>
      <Seo title={"الرؤية والرسالة - الطريق المشرق للتدريب والتطوير"} description={"تعرف على رؤية ورسالة الطريق المشرق للتدريب والتطوير في مجال الإرشاد المهني"} keywords={"رؤية، رسالة، الطريق المشرق، التدريب والتطوير"} />
      <VisionMission view={view} />
    </>
  );
}
