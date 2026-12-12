// Generated from resources/views/auth/login.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { loginAction } from "@/app/(auth)/actions";
import { SocialButtons } from "./SocialButtons";
import { TurnstileWidget } from "@/views/Turnstile";

import { escapeHtml } from "@/views/helpers";

export function Login({ view, social }: { view: View; social: { google: boolean; apple: boolean } }) {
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
              <h2 className="text-2xl font-bold text-brand-dark text-center mb-2">تسجيل الدخول</h2>
              <p className="text-brand-textMuted text-center mb-8">أدخل بياناتك للوصول إلى حسابك</p>
              
              
              {flash.success ? (<>
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-6">
                      <p>{flash.success}</p>
                  </div>
              </>) : null}
              
              
              {Object.keys(errors).length > 0 ? (<>
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6">
                      <ul className="list-disc list-inside">
                          {Object.values(errors).flat().map((error, index) => (<Fragment key={index}>
                              <li>{error}</li>
                          </Fragment>))}
                      </ul>
                      
                      
                      {flash.show_resend ? (<>
                          <div className="mt-4 pt-4 border-t border-red-200">
                              <p className="text-sm mb-2">لم تستلم رابط التفعيل؟</p>
                              <form action={route("verification.resend")} method="POST" className="inline">
                                  
                                  <input type="hidden" name="email" defaultValue={String(flash.unverified_email ?? old("email"))} />
                                  <button type="submit" className="text-brand-DEFAULT font-bold hover:underline">
                                      إعادة إرسال رابط التفعيل
                                  </button>
                              </form>
                          </div>
                      </>) : null}
                  </div>
              </>) : null}
              
              
              {flash.error ? (<>
                  <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-xl mb-6">
                      <p>{flash.error}</p>
                  </div>
              </>) : null}
              
              <SocialButtons view={view} google={social.google} apple={social.apple} />
  
              <div className="flex items-center gap-4 my-6">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-brand-textMuted text-sm">أو بكلمة المرور</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
              </div>
  
              <form action={loginAction} className="space-y-6">
                  
                  
                  
                  <div>
                      <label htmlFor="email" className="block text-brand-dark font-medium mb-2">
                          البريد الإلكتروني
                      </label>
                      <div className="relative">
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                              <i className="fas fa-envelope"></i>
                          </span>
                          <input type="email" id="email" name="email" defaultValue={old("email")} required autoFocus className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="example@email.com" />
                      </div>
                  </div>
                  
                  
                  <div>
                      <label htmlFor="password" className="block text-brand-dark font-medium mb-2">
                          كلمة المرور
                      </label>
                      <div className="relative">
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                              <i className="fas fa-lock"></i>
                          </span>
                          <input type="password" id="password" name="password" required className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="••••••••" />
                      </div>
                  </div>
                  
                  
                  <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" name="remember" className="w-4 h-4 text-brand-gold rounded focus:ring-brand-gold" />
                          <span className="text-brand-textMuted text-sm">تذكرني</span>
                      </label>
                      <a href={route("password.forgot")} className="text-brand-DEFAULT text-sm hover:text-brand-gold transition">
                          نسيت كلمة المرور؟
                      </a>
                  </div>
                  
                  <TurnstileWidget view={view} />
  
                  
                  <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg">
                      <i className="fas fa-sign-in-alt ml-2"></i>
                      تسجيل الدخول
                  </button>
              </form>
              
              
              <div className="flex items-center gap-4 my-6">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-brand-textMuted text-sm">أو</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              
              
              <p className="text-center text-brand-textMuted">
                  ليس لديك حساب؟
                  <a href={route("register")} className="text-brand-DEFAULT font-bold hover:text-brand-gold">
                      سجل الآن
                  </a>
              </p>
          </div>
          
          
          <div className="text-center mt-6">
              <a href={route("home")} className="text-gray-300 hover:text-white transition">
                  <i className="fas fa-arrow-right ml-2"></i>
                  العودة للرئيسية
              </a>
          </div>
      </div>
  
  </div>
  );
}
