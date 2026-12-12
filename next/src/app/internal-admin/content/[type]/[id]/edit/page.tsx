import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { contentConfig, contentOf } from "@/db/adminContent";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminContentEdit } from "@/views/admin/ContentEdit";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  const { view, newAttemptsCount } = await adminContext();
  const item = await contentOf(getDb(), idParam(id));
  if (!item) notFound();
  return (
    <AdminFrame view={view} active="admin.content.edit" contentType={type} newAttemptsCount={newAttemptsCount}>
      <AdminContentEdit view={view} type={type} config={contentConfig(type)} item={item} />
    </AdminFrame>
  );
}
