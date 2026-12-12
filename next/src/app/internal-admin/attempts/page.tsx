import { getDb } from "@/db";
import { ASSESSMENT_TYPES, attemptStats, attemptsPage } from "@/db/adminAssessments";
import { adminContext } from "@/lib/admin-page";
import { AdminAttemptsIndex } from "@/views/admin/AttemptsIndex";
import { AdminFrame } from "@/views/admin/Frame";
import { deleteAttemptAction } from "../actions";

export const dynamic = "force-dynamic";

type Query = { page?: string; search?: string; assessment?: string; status?: string; from_date?: string; to_date?: string };

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const { view, newAttemptsCount } = await adminContext();
  const q = await searchParams;
  const db = getDb();
  const filters = { search: q.search, assessment: q.assessment, status: q.status, from_date: q.from_date, to_date: q.to_date };
  const attempts = await attemptsPage(db, filters, Number(q.page) || 1);
  const stats = await attemptStats(db, new Date());
  return (
    <AdminFrame view={view} active="admin.attempts.index" newAttemptsCount={newAttemptsCount}>
      <AdminAttemptsIndex view={view} attempts={attempts} stats={stats} assessmentTypes={ASSESSMENT_TYPES} query={filters} deleteAction={deleteAttemptAction} />
    </AdminFrame>
  );
}
