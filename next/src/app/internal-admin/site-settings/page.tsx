import { adminContext } from "@/lib/admin-page";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminSiteSettings } from "@/views/admin/SiteSettings";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  return (
    <AdminFrame view={view} active="admin.site-settings.index" newAttemptsCount={newAttemptsCount}>
      <AdminSiteSettings view={view} />
    </AdminFrame>
  );
}
