import { getDb } from "@/db";
import { clientBookings } from "@/db/consultations";
import { requireUser } from "@/lib/auth/guard";
import { Seo } from "@/views/Seo";
import { MyBookings } from "@/views/consultations/MyBookings";

export const dynamic = "force-dynamic";

export default async function Page() {
  const view = await requireUser();
  const { upcoming, past } = await clientBookings(getDb(), view.user.id, new Date());
  return (
    <>
      <Seo title="حجوزاتي" noindex />
      <MyBookings view={view} upcomingBookings={upcoming} pastBookings={past} />
    </>
  );
}
