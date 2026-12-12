// Generated from resources/views/auth/login-code-verify.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { verifyLoginCodeAction } from "@/app/(auth)/actions";
import { escapeHtml } from "@/views/helpers";

export function LoginCodeVerify({ view, email }: { view: View; email: string }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = أدخل رمز الدخول
  

  return (
  <>
  <h2 className="text-2xl font-bold text-brand-dark text-center mb-2">أدخل رمز الدخول</h2>
      <p className="text-brand-textMuted text-center mb-8">
          أرسلنا الرمز إلى <span className="font-bold text-brand-dark" dir="ltr">{email}</span>.
          إن لم تجده، تحقق من مجلد الرسائل غير المرغوب فيها.
      </p>
  
      <form action={verifyLoginCodeAction} className="space-y-6">
          
  
          <div>
              <label htmlFor="code" className="block text-brand-dark font-medium mb-2">الرمز</label>
              <input type="text" id="code" name="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={6 + 2} dir="ltr" className="w-full px-4 py-4 rounded-xl border border-gray-200 text-center text-3xl font-bold tracking-[0.5em] focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="••••••" />
          </div>
  
          <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg">
              <i className="fas fa-sign-in-alt ml-2"></i>
              تسجيل الدخول
          </button>
      </form>
  
      <p className="text-center text-brand-textMuted mt-6 text-sm">
          لم يصلك الرمز أو انتهت صلاحيته؟
          <a href={route("login.code")} className="text-brand-DEFAULT font-bold hover:text-brand-gold">اطلب رمزًا جديدًا</a>
      </p>
  </>
  
  );
}
