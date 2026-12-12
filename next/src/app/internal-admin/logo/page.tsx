import { adminContext } from "@/lib/admin-page";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminLogoUpload } from "@/views/admin/LogoUpload";
import { uploadLogoAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.logo.index" newAttemptsCount={newAttemptsCount}>
      <AdminLogoUpload view={view} time={Math.floor(Date.now() / 1000)} action={uploadLogoAction} />
    </AdminFrame>
  );
}
