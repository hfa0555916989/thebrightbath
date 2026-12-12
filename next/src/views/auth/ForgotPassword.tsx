// Generated from resources/views/auth/forgot-password.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { sendResetLinkAction } from "@/app/(auth)/actions";
import { TurnstileWidget } from "@/views/Turnstile";
import { escapeHtml } from "@/views/helpers";

export function ForgotPassword({ view }: { view: View }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  
  

  return (
  <div className="font-sans antialiased bg-gradient-to-br from-brand-DEFAULT via-brand-dark to-brand-DEFAULT min-h-screen flex items-center justify-center p-4">
  <div className="w-full max-w-md">
          
          <div className="text-center mb-8">
              <a href={route("home")} className="inline-block">
                  <h1 className="text-3xl font-bold text-white">
                      الطريق <span className="text-brand-gold">المشرق</span>
                  </h1>
              </a>
              <p className="text-gray-300 mt-2">للتدريب والتطوير</p>
          </div>
          
          
          <div className="bg-white rounded-2xl shadow-2xl p-8">
              <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-brand-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-key text-brand-gold text-2xl"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-brand-dark">نسيت كلمة المرور؟</h2>
                  <p className="text-gray-500 mt-2">أدخل بريدك الإلكتروني وسنرسل لك رابط استعادة كلمة المرور</p>
              </div>
              
              
              {flash.success ? (<>
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-6">
                      <div className="flex items-center gap-2">
                          <i className="fas fa-check-circle"></i>
                          <p>{flash.success}</p>
                      </div>
                  </div>
              </>) : null}
              
              
              {flash.error ? (<>
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6">
                      <div className="flex items-center gap-2">
                          <i className="fas fa-exclamation-circle"></i>
                          <p>{flash.error}</p>
                      </div>
                  </div>
              </>) : null}
              
              {Object.keys(errors).length > 0 ? (<>
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6">
                      <ul className="list-disc list-inside">
                          {Object.values(errors).flat().map((error, index) => (<Fragment key={index}>
                              <li>{error}</li>
                          </Fragment>))}
                      </ul>
                  </div>
              </>) : null}
              
              <form action={sendResetLinkAction} className="space-y-6">
                  
                  
                  
                  <div>
                      <label htmlFor="email" className="block text-brand-dark font-medium mb-2">
                          البريد الإلكتروني
                      </label>
                      <div className="relative">
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                              <i className="fas fa-envelope"></i>
                          </span>
                          <input type="email" id="email" name="email" defaultValue={old("email")} required autoFocus className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="example@email.com" />
                      </div>
                  </div>
                  
                  <TurnstileWidget view={view} />
  
                  
                  <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg">
                      <i className="fas fa-paper-plane ml-2"></i>
                      إرسال رابط الاستعادة
                  </button>
              </form>
              
              
              <div className="mt-6 text-center">
                  <a href={route("login")} className="text-brand-DEFAULT hover:text-brand-gold transition">
                      <i className="fas fa-arrow-right ml-2"></i>
                      العودة لتسجيل الدخول
                  </a>
              </div>
          </div>
          
          
          <div className="text-center mt-6">
              <a href={route("home")} className="text-gray-300 hover:text-white transition">
                  <i className="fas fa-home ml-2"></i>
                  العودة للرئيسية
              </a>
          </div>
      </div>
  
  </div>
  );
}
