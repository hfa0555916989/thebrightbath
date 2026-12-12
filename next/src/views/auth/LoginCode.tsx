// Generated from resources/views/auth/login-code.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { sendLoginCodeAction } from "@/app/(auth)/actions";
import { TurnstileWidget } from "@/views/Turnstile";
import { escapeHtml } from "@/views/helpers";

export function LoginCode({ view }: { view: View }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = الدخول برمز البريد
  

  return (
  <>
  <h2 className="text-2xl font-bold text-brand-dark text-center mb-2">الدخول برمز البريد</h2>
      <p className="text-brand-textMuted text-center mb-8">أدخل بريدك وسنرسل لك رمزًا من {6} أرقام. لا تحتاج كلمة مرور، وإن لم يكن لديك حساب ننشئه لك.</p>
  
      <form action={sendLoginCodeAction} className="space-y-6">
          
  
          <div>
              <label htmlFor="email" className="block text-brand-dark font-medium mb-2">البريد الإلكتروني</label>
              <div className="relative">
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                      <i className="fas fa-envelope"></i>
                  </span>
                  <input type="email" id="email" name="email" defaultValue={old("email")} required autoFocus autoComplete="email" className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="example@email.com" />
              </div>
          </div>
  
          <TurnstileWidget view={view} />
  
          <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg">
              <i className="fas fa-paper-plane ml-2"></i>
              أرسل لي الرمز
          </button>
      </form>
  </>
  
  );
}
