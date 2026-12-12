import { adminContext } from "@/lib/admin-page";
import { AdminChapterCreate } from "@/views/admin/ChapterCreate";
import { AdminFrame } from "@/views/admin/Frame";
import { createChapterAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.book-chapters.create" newAttemptsCount={newAttemptsCount}>
      <AdminChapterCreate view={view} createAction={createChapterAction} />
    </AdminFrame>
  );
}
