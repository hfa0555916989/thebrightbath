import { getDb } from "@/db";
import { adminChapters } from "@/db/adminAssessments";
import { adminContext } from "@/lib/admin-page";
import { AdminChaptersIndex } from "@/views/admin/ChaptersIndex";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.book-chapters.index" newAttemptsCount={newAttemptsCount}>
      <AdminChaptersIndex view={view} chapters={await adminChapters(getDb())} />
    </AdminFrame>
  );
}
