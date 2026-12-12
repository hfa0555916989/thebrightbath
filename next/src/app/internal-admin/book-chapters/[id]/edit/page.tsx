import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { adminChapterOf } from "@/db/adminAssessments";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminChapterEdit } from "@/views/admin/ChapterEdit";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const chapter = await adminChapterOf(getDb(), idParam((await params).id));
  if (!chapter) notFound();
  return (
    <AdminFrame view={view} active="admin.book-chapters.edit" newAttemptsCount={newAttemptsCount}>
      <AdminChapterEdit view={view} chapter={chapter} />
    </AdminFrame>
  );
}
