import { adminContext } from "@/lib/admin-page";
import { contentConfig } from "@/db/adminContent";
import { AdminContentCreate } from "@/views/admin/ContentCreate";
import { AdminFrame } from "@/views/admin/Frame";
import { createContentAction } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.content.create" contentType={type} newAttemptsCount={newAttemptsCount}>
      <AdminContentCreate view={view} type={type} config={contentConfig(type)} action={createContentAction.bind(null, type)} />
    </AdminFrame>
  );
}
