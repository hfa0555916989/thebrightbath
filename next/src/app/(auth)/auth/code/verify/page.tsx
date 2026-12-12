import { redirect } from "next/navigation";
import { rememberedLoginEmail } from "@/lib/auth/actions-support";
import { guestView } from "@/lib/auth/guest";
import { routePath } from "@/lib/routes";
import { AuthCard } from "@/views/auth/AuthCard";
import { LoginCodeVerify } from "@/views/auth/LoginCodeVerify";

export const dynamic = "force-dynamic";

export default async function LoginCodeVerifyPage() {
  const view = await guestView();
  const email = await rememberedLoginEmail();
  if (!email) redirect(routePath("login.code"));

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-brand-DEFAULT via-brand-dark to-brand-DEFAULT">
      <title>أدخل رمز الدخول - الطريق المشرق</title>
      <AuthCard view={view}>
        <LoginCodeVerify view={view} email={email} />
      </AuthCard>
    </div>
  );
}
