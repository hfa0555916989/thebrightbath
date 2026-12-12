import { getDb } from "@/db";
import { listConsultants } from "@/db/consultations";
import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { ConsultationsIndex } from "@/views/consultations/Index";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const raw = (await searchParams).page ?? "1";
  const page = /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : 1;
  const [view, consultants] = await Promise.all([getView(), listConsultants(getDb(), page)]);
  return (
    <>
      <Seo title="استشارات فورية" />
      <ConsultationsIndex view={view} consultants={consultants} />
    </>
  );
}
