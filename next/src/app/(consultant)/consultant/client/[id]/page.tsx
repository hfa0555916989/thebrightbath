import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { clientDetailsOf } from "@/db/consultantPanel";
import { idParam } from "@/lib/auth/guard";
import { panelContext } from "@/lib/consultant-page";
import { ConsultantClientDetails } from "@/views/consultant/ClientDetails";
import { ConsultantFrame } from "@/views/consultant/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = idParam((await params).id);
  const { view, consultant, pendingCount } = await panelContext();
  const found = await clientDetailsOf(getDb(), consultant.id, id, new Date());
  if (!found) notFound();
  return (
    <ConsultantFrame view={view} title="تفاصيل العميل" active="consultant.client-details" pendingCount={pendingCount}>
      <ConsultantClientDetails view={view} booking={found.booking} assessmentResults={found.assessmentResults} />
    </ConsultantFrame>
  );
}
