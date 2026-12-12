import { guestView, socialProviders } from "@/lib/auth/guest";
import { Register } from "@/views/auth/Register";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const view = await guestView();
  return (
    <>
      <title>إنشاء حساب جديد - الطريق المشرق</title>
      <Register view={view} social={socialProviders()} />
    </>
  );
}
