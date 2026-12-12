import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { Values } from "@/views/pages/Values";
import { getDb } from "@/db";
import { activeContent } from "@/db/publicContent";
export const dynamic = "force-dynamic";

export default async function Page() {
  const [view, values] = await Promise.all([getView(), activeContent(getDb(), "value", "global")]);
  return (
    <>
      <Seo title={"القيم - الطريق المشرق للتدريب والتطوير"} description={"تعرف على القيم الأساسية التي توجه عمل الطريق المشرق للتدريب والتطوير"} keywords={"قيمنا، التميز، الأمانة، الإبداع، الشراكة"} />
      <Values view={view} values={values} />
    </>
  );
}
