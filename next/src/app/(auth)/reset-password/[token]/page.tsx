import { redirect } from "next/navigation";
import { guestView } from "@/lib/auth/guest";
import { routePath } from "@/lib/routes";
import { resetFormFor } from "@/services/auth";
import { runtimeContext } from "@/services/runtime";
import { ResetPassword } from "@/views/auth/ResetPassword";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const view = await guestView();
  const { token } = await params;

  const form = await resetFormFor(runtimeContext(), token);
  // A page cannot set the flash cookie, so the reason travels as a known notice code
  // that /forgot-password turns back into the message (see NOTICES there).
  if ("redirect" in form) redirect(`${routePath("password.forgot")}?notice=reset_invalid`);

  return (
    <>
      <title>تعيين كلمة مرور جديدة - الطريق المشرق</title>
      <ResetPassword view={view} token={token} email={form.email} />
    </>
  );
}
