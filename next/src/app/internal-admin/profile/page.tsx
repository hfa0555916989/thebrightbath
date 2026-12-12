import { notFound } from "next/navigation";
import { saveAdminProfileAction } from "../actions";
import { getDb } from "@/db";
import { profileOf } from "@/db/client";
import { adminContext } from "@/lib/admin-page";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminProfile } from "@/views/admin/Profile";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  const profile = await profileOf(getDb(), view.user!.id);
  if (!profile) notFound();
  return (
    <AdminFrame view={view} active="admin.profile" newAttemptsCount={newAttemptsCount}>
      <AdminProfile view={view} profile={profile} saveAction={saveAdminProfileAction} />
    </AdminFrame>
  );
}
