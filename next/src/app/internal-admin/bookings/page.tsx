import { getDb } from "@/db";
import { adminBookingsPage } from "@/db/admin";
import { adminContext } from "@/lib/admin-page";
import { AdminBookingsIndex } from "@/views/admin/BookingsIndex";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const now = new Date();
  const bookings = await adminBookingsPage(getDb(), Number((await searchParams).page) || 1, now);
  return (
    <AdminFrame view={view} active="admin.bookings.index" newAttemptsCount={newAttemptsCount} now={now}>
      <AdminBookingsIndex view={view} bookings={bookings} />
    </AdminFrame>
  );
}
