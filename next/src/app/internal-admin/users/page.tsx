import { getDb } from "@/db";
import { adminUsersPage } from "@/db/admin";
import { adminContext } from "@/lib/admin-page";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminUsers } from "@/views/admin/Users";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; search?: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const now = new Date();
  const q = await searchParams;
  const users = await adminUsersPage(getDb(), Number(q.page) || 1, now);
  return (
    <AdminFrame view={view} active="admin.users.index" newAttemptsCount={newAttemptsCount} now={now}>
      <AdminUsers view={view} users={users} search={q.search ?? ""} />
    </AdminFrame>
  );
}
