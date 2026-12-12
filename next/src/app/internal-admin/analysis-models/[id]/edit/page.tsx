import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { adminModelOf } from "@/db/adminModels";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminModelEdit } from "@/views/admin/ModelEdit";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const model = await adminModelOf(getDb(), idParam((await params).id));
  if (!model) notFound();
  return (
    <AdminFrame view={view} active="admin.analysis-models.edit" newAttemptsCount={newAttemptsCount}>
      <AdminModelEdit view={view} model={model} />
    </AdminFrame>
  );
}
