import { getDb } from "@/db";
import { publishedChapters } from "@/db/library";
import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { LibraryIndex } from "@/views/library/LibraryIndex";
export const dynamic = "force-dynamic";

export default async function Page() {
  const [view, chapters] = await Promise.all([getView(), publishedChapters(getDb())]);
  return (
    <>
      <Seo title={"مفاتيح رحلتك المهنية - الطريق المشرق للتدريب والتطوير"} description={"مفاتيح رحلتك المهنية - اكتشف طريقك وابدأ رحلتك مع الطريق المشرق"} keywords={"مفاتيح رحلتك المهنية، التطوير المهني، الإرشاد الوظيفي، تطوير الذات"} />
      <LibraryIndex view={view} chapters={chapters} />
    </>
  );
}
