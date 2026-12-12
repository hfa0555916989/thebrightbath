import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { consultantWithSlots } from "@/db/consultations";
import { idParam } from "@/lib/auth/guard";
import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { ConsultantShow } from "@/views/consultations/Show";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = idParam((await params).id);
  const [view, found] = await Promise.all([getView(), consultantWithSlots(getDb(), id, new Date())]);
  if (!found) notFound();
  return (
    <>
      <Seo title={"حجز موعد مع " + found.consultant.user.name} />
      <ConsultantShow view={view} consultant={found.consultant} availableSlots={found.availableSlots} />
    </>
  );
}
