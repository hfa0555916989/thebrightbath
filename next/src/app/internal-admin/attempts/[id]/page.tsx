import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { openAttemptCount } from "@/db/admin";
import { counselorOptions } from "@/db/adminAssessments";
import { adminContext } from "@/lib/admin-page";
import { idParam } from "@/lib/auth/guard";
import { openAttempt } from "@/services/adminAttempts";
import { runtimeContext } from "@/services/runtime";
import { AdminAttemptShow } from "@/views/admin/AttemptShow";
import { AdminFrame } from "@/views/admin/Frame";
import { deleteAttemptAction, updateAttemptAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { view } = await adminContext();
  const id = idParam((await params).id);
  const attempt = await openAttempt(runtimeContext(), id); // opening a new result marks it as viewed
  if (!attempt) notFound();
  const db = getDb();
  return (
    <AdminFrame view={view} active="admin.attempts.show" newAttemptsCount={await openAttemptCount(db)}>
      <AdminAttemptShow view={view} attempt={attempt} counselors={await counselorOptions(db)} updateAction={updateAttemptAction.bind(null, id)} deleteAction={deleteAttemptAction.bind(null, id)} />
    </AdminFrame>
  );
}
