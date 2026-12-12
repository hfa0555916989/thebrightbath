import { getDb } from "@/db";
import { resultsPage } from "@/db/client";
import { requireUser } from "@/lib/auth/guard";
import { Seo } from "@/views/Seo";
import { ClientResults } from "@/views/client/Results";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const view = await requireUser();
  const raw = (await searchParams).page ?? "1";
  const page = /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : 1;
  const results = await resultsPage(getDb(), view.user.id, page);
  return (
    <>
      <Seo title="نتائج اختباراتي" noindex />
      <ClientResults view={view} results={results} />
    </>
  );
}
