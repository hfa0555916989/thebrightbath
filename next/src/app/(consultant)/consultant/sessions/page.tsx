import { getDb } from "@/db";
import { sessionsPage } from "@/db/consultantPanel";
import { panelContext } from "@/lib/consultant-page";
import { ConsultantFrame } from "@/views/consultant/Frame";
import { ConsultantSessions } from "@/views/consultant/Sessions";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { view, consultant, pendingCount } = await panelContext();
  const raw = (await searchParams).page ?? "1";
  const page = /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : 1;
  const sessions = await sessionsPage(getDb(), consultant.id, page, new Date());
  return (
    <ConsultantFrame view={view} title="جميع الجلسات" active="consultant.sessions" pendingCount={pendingCount}>
      <ConsultantSessions view={view} sessions={sessions} />
    </ConsultantFrame>
  );
}
