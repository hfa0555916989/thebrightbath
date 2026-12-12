import { getDb } from "@/db";
import { adminConsultantsPage } from "@/db/adminConsultants";
import { adminContext } from "@/lib/admin-page";
import { AdminConsultantsIndex } from "@/views/admin/ConsultantsIndex";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const consultants = await adminConsultantsPage(getDb(), Number((await searchParams).page) || 1);
  return (
    <AdminFrame view={view} active="admin.consultants.index" newAttemptsCount={newAttemptsCount}>
      <AdminConsultantsIndex view={view} consultants={consultants} />
    </AdminFrame>
  );
}
