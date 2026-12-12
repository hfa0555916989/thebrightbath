import { getDb } from "@/db";
import { transactionsPage } from "@/db/adminFinance";
import { adminContext } from "@/lib/admin-page";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminTransactions } from "@/views/admin/Transactions";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; status?: string; search?: string }> }) {
  const { view, newAttemptsCount } = await adminContext();
  const q = await searchParams;
  const transactions = await transactionsPage(getDb(), { status: q.status, search: q.search, page: Number(q.page) || 1 });
  return (
    <AdminFrame view={view} active="admin.payment-settings.transactions" newAttemptsCount={newAttemptsCount}>
      <AdminTransactions view={view} transactions={transactions} status={q.status ?? ""} search={q.search ?? ""} />
    </AdminFrame>
  );
}
