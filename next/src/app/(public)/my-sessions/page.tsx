import { getDb } from "@/db";
import { pastBookingsPage } from "@/db/client";
import { clientBookings } from "@/db/consultations";
import { requireUser } from "@/lib/auth/guard";
import { Seo } from "@/views/Seo";
import { ClientSessions } from "@/views/client/Sessions";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const view = await requireUser();
  const raw = (await searchParams).page ?? "1";
  const page = /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : 1;
  const now = new Date();
  const [{ upcoming }, past] = await Promise.all([clientBookings(getDb(), view.user.id, now), pastBookingsPage(getDb(), view.user.id, page, now)]);
  return (
    <>
      <Seo title="جلساتي" noindex />
      <ClientSessions view={view} upcomingBookings={upcoming} pastBookings={past} />
    </>
  );
}
