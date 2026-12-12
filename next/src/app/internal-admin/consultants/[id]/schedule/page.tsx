import { notFound } from "next/navigation";
import { saveConsultantScheduleAction } from "../../../actions";
import { getDb } from "@/db";
import { adminConsultantOf, schedulesByDay } from "@/db/adminConsultants";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { AdminConsultantSchedule } from "@/views/admin/ConsultantSchedule";
import { AdminFrame } from "@/views/admin/Frame";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const id = idParam((await params).id);
  const db = getDb();
  const consultant = await adminConsultantOf(db, id);
  if (!consultant) notFound();
  return (
    <AdminFrame view={view} active="admin.consultants.schedule" newAttemptsCount={newAttemptsCount}>
      <AdminConsultantSchedule view={view} consultant={consultant} schedules={await schedulesByDay(db, id)} saveAction={saveConsultantScheduleAction.bind(null, id)} />
    </AdminFrame>
  );
}
