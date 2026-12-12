import { guestView } from "@/lib/auth/guest";
import { ForgotPassword } from "@/views/auth/ForgotPassword";

export const dynamic = "force-dynamic";

/** Messages a redirect from another page may ask for by code (never by text). */
const NOTICES: Record<string, string> = {
  reset_invalid: "رابط استعادة كلمة المرور غير صالح أو منتهي الصلاحية.",
};

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const base = await guestView();
  const { notice } = await searchParams;
  const error = typeof notice === "string" ? NOTICES[notice] : undefined;
  const view = error && !base.flash.error ? { ...base, flash: { ...base.flash, error } } : base;

  return (
    <>
      <title>نسيت كلمة المرور - الطريق المشرق</title>
      <ForgotPassword view={view} />
    </>
  );
}
