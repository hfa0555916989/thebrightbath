import { getDb } from "@/db";
import { contentConfig, contentList } from "@/db/adminContent";
import { adminContext } from "@/lib/admin-page";
import { AdminContentIndex } from "@/views/admin/ContentIndex";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const { view, newAttemptsCount } = await adminContext();
  const config = contentConfig(type);
  return (
    <AdminFrame view={view} active="admin.content.index" contentType={type} newAttemptsCount={newAttemptsCount}>
      <AdminContentIndex view={view} type={type} config={config} items={await contentList(getDb(), config)} />
    </AdminFrame>
  );
}
