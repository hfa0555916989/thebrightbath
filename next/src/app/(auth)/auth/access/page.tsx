import { guestView, socialProviders } from "@/lib/auth/guest";
import { Login } from "@/views/auth/Login";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const view = await guestView();
  return (
    <>
      <title>تسجيل الدخول - الطريق المشرق</title>
      <Login view={view} social={socialProviders()} />
    </>
  );
}
