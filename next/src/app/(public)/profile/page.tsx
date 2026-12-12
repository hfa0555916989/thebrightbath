import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { profileOf } from "@/db/client";
import { requireUser } from "@/lib/auth/guard";
import { Seo } from "@/views/Seo";
import { ClientProfile } from "@/views/client/Profile";

export const dynamic = "force-dynamic";

export default async function Page() {
  const view = await requireUser();
  const profile = await profileOf(getDb(), view.user.id);
  if (!profile) notFound();
  return (
    <>
      <Seo title="الملف الشخصي" noindex />
      <ClientProfile view={view} profile={profile} />
    </>
  );
}
