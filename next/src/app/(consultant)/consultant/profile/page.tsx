import { panelContext } from "@/lib/consultant-page";
import { ConsultantFrame } from "@/views/consultant/Frame";
import { ConsultantProfile } from "@/views/consultant/Profile";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, consultant, pendingCount } = await panelContext();
  return (
    <ConsultantFrame view={view} title="الملف الشخصي" active="consultant.profile" pendingCount={pendingCount}>
      <ConsultantProfile view={view} consultant={consultant} />
    </ConsultantFrame>
  );
}
