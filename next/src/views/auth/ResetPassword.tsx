// Generated from resources/views/auth/reset-password.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { escapeHtml } from "@/views/helpers";

export function ResetPassword({ view, token, email }: { view: View; token: string; email: string }) {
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
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-lock text-green-600 text-2xl"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-brand-dark">تعيين كلمة مرور جديدة</h2>
                  <p className="text-gray-500 mt-2">أدخل كلمة المرور الجديدة لحسابك</p>
              </div>
              
              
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
              
              <form method="POST" action={route("password.update")} className="space-y-6">
                  
                  <input type="hidden" name="token" value={token} />
                  <input type="hidden" name="email" value={email} />
                  
                  
                  <div>
                      <label className="block text-brand-dark font-medium mb-2">
                          البريد الإلكتروني
                      </label>
                      <div className="px-4 py-3 rounded-xl bg-gray-100 text-gray-600">
                          {email}
                      </div>
                  </div>
                  
                  
                  <div>
                      <label htmlFor="password" className="block text-brand-dark font-medium mb-2">
                          كلمة المرور الجديدة
                      </label>
                      <div className="relative">
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                              <i className="fas fa-lock"></i>
                          </span>
                          <input type="password" id="password" name="password" required className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="••••••••" />
                      </div>
                  </div>
                  
                  
                  <div>
                      <label htmlFor="password_confirmation" className="block text-brand-dark font-medium mb-2">
                          تأكيد كلمة المرور
                      </label>
                      <div className="relative">
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                              <i className="fas fa-lock"></i>
                          </span>
                          <input type="password" id="password_confirmation" name="password_confirmation" required className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="••••••••" />
                      </div>
                  </div>
                  
                  
                  <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-600">
                      <p className="font-medium mb-2">متطلبات كلمة المرور:</p>
                      <ul className="space-y-1">
                          <li><i className="fas fa-check-circle text-green-500 ml-2"></i>8 أحرف على الأقل</li>
                          <li><i className="fas fa-check-circle text-green-500 ml-2"></i>حرف كبير وحرف صغير</li>
                          <li><i className="fas fa-check-circle text-green-500 ml-2"></i>رقم واحد على الأقل</li>
                      </ul>
                  </div>
                  
                  
                  <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg">
                      <i className="fas fa-save ml-2"></i>
                      حفظ كلمة المرور الجديدة
                  </button>
              </form>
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
