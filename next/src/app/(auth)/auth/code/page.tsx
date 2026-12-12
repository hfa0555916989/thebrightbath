import { guestView } from "@/lib/auth/guest";
import { AuthCard } from "@/views/auth/AuthCard";
import { LoginCode } from "@/views/auth/LoginCode";

export const dynamic = "force-dynamic";

export default async function LoginCodePage() {
  const view = await guestView();
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-brand-DEFAULT via-brand-dark to-brand-DEFAULT">
      <title>الدخول برمز البريد - الطريق المشرق</title>
      <AuthCard view={view}>
        <LoginCode view={view} />
      </AuthCard>
    </div>
  );
}
