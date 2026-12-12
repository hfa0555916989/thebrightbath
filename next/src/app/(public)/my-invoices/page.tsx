import { getDb } from "@/db";
import { invoicesPage } from "@/db/client";
import { requireUser } from "@/lib/auth/guard";
import { Seo } from "@/views/Seo";
import { ClientInvoices } from "@/views/client/Invoices";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const view = await requireUser();
  const raw = (await searchParams).page ?? "1";
  const page = /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : 1;
  const payments = await invoicesPage(getDb(), view.user.id, page);
  return (
    <>
      <Seo title="فواتيري" noindex />
      <ClientInvoices view={view} payments={payments} />
    </>
  );
}
