import { notFound } from "next/navigation";
import { updateBookingAction } from "../../actions";
import { getDb } from "@/db";
import { adminBookingOf } from "@/db/admin";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminBookingShow } from "@/views/admin/BookingShow";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const now = new Date();
  const found = await adminBookingOf(getDb(), idParam((await params).id), now);
  if (!found) notFound();
  return (
    <AdminFrame view={view} active="admin.bookings.show" newAttemptsCount={newAttemptsCount} now={now}>
      <AdminBookingShow view={view} booking={found.booking} transaction={found.transaction} updateAction={updateBookingAction} />
    </AdminFrame>
  );
}
