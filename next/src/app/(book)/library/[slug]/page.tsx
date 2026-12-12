import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { canAccessChapter, publishedChapterBySlug } from "@/db/library";
import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { ChapterLocked } from "@/views/library/ChapterLocked";
import { ChapterShow } from "@/views/library/ChapterShow";
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const [view, chapter] = await Promise.all([getView(), params.then((p) => publishedChapterBySlug(getDb(), decodeURIComponent(p.slug)))]);
  if (!chapter) notFound();
  if (!canAccessChapter(chapter, view.user)) {
    return (
      <>
        <Seo title={"فصل مقفل - الكتاب المهني - الطريق المشرق"} description={"هذا الفصل مقفل - اشترك للحصول على الوصول الكامل للكتاب المهني"} />
        <ChapterLocked view={view} chapter={chapter} />
      </>
    );
  }
  return (
    <>
      <Seo title={`${chapter.title} - الكتاب المهني - الطريق المشرق`} description={`قراءة فصل: ${chapter.title} من الكتاب المهني الخاص بالطريق المشرق للتدريب والتطوير`} keywords={`الكتاب المهني، ${chapter.title}، التطوير المهني`} />
      <ChapterShow view={view} chapter={chapter} />
    </>
  );
}
