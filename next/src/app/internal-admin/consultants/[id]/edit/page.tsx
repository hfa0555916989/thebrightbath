import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { platformCommissionRate } from "@/db/commission";
import { adminConsultantOf } from "@/db/adminConsultants";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminConsultantEdit } from "@/views/admin/ConsultantEdit";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const consultant = await adminConsultantOf(getDb(), idParam((await params).id));
  if (!consultant) notFound();
  return (
    <AdminFrame view={view} active="admin.consultants.edit" newAttemptsCount={newAttemptsCount}>
      <AdminConsultantEdit view={view} consultant={consultant} platformRate={await platformCommissionRate(getDb())} />
    </AdminFrame>
  );
}
