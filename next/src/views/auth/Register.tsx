// Generated from resources/views/auth/register.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { registerAction } from "@/app/(auth)/actions";
import { SocialButtons } from "./SocialButtons";
import { TurnstileWidget } from "@/views/Turnstile";

import { escapeHtml } from "@/views/helpers";

export function Register({ view, social }: { view: View; social: { google: boolean; apple: boolean } }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  
  

  return (
  <div className="font-sans antialiased min-h-screen flex">
  <div className="hidden lg:flex lg:w-1/2 relative">
          <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" alt="مستقبل مهني مشرق" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-l from-brand-dark/90 to-brand-dark/50"></div>
          
          
          <div className="absolute inset-0 flex flex-col justify-center p-12 text-white">
              <h2 className="text-4xl font-bold mb-6">انضم إلى مجتمع الطريق المشرق</h2>
              <p className="text-xl text-gray-200 mb-8 leading-relaxed">
                  اكتشف ميولك المهنية واحصل على إرشاد متخصص يساعدك في بناء مستقبلك الوظيفي
              </p>
              
              <div className="space-y-4">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                          <i className="fas fa-clipboard-list text-brand-gold text-xl"></i>
                      </div>
                      <div>
                          <h3 className="font-bold">اختبارات علمية معتمدة</h3>
                          <p className="text-gray-300 text-sm">اكتشف شخصيتك المهنية بدقة</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                          <i className="fas fa-file-pdf text-brand-gold text-xl"></i>
                      </div>
                      <div>
                          <h3 className="font-bold">تقارير مفصلة</h3>
                          <p className="text-gray-300 text-sm">احصل على تحليل شامل لنتائجك</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                          <i className="fas fa-user-tie text-brand-gold text-xl"></i>
                      </div>
                      <div>
                          <h3 className="font-bold">إرشاد متخصص</h3>
                          <p className="text-gray-300 text-sm">مستشارون خبراء لمساعدتك</p>
                      </div>
                  </div>
              </div>
          </div>
      </div>
      
      
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-brand-bg">
          <div className="w-full max-w-md">
              
              <div className="text-center mb-8">
                  <a href={route("home")} className="inline-block">
                      <h1 className="text-3xl font-bold text-brand-dark">
                          الطريق <span className="text-brand-gold">المشرق</span>
                      </h1>
                  </a>
                  <p className="text-brand-textMuted mt-2">للتدريب والتطوير</p>
              </div>
              
              
              <div className="bg-white rounded-2xl shadow-xl p-8">
                  <h2 className="text-2xl font-bold text-brand-dark text-center mb-2">إنشاء حساب جديد</h2>
                  <p className="text-brand-textMuted text-center mb-8">أدخل بياناتك لإنشاء حسابك</p>
                  
                  
                  {Object.keys(errors).length > 0 ? (<>
                      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6">
                          <ul className="list-disc list-inside text-sm">
                              {Object.values(errors).flat().map((error, index) => (<Fragment key={index}>
                                  <li>{error}</li>
                              </Fragment>))}
                          </ul>
                      </div>
                  </>) : null}
                  
                  <SocialButtons view={view} google={social.google} apple={social.apple} />
  
                  <div className="flex items-center gap-4 my-6">
                      <div className="flex-1 h-px bg-gray-200"></div>
                      <span className="text-brand-textMuted text-sm">أو أنشئ حسابًا بكلمة مرور</span>
                      <div className="flex-1 h-px bg-gray-200"></div>
                  </div>
  
                  <form action={registerAction} className="space-y-5">
                      
                      
                      
                      <div>
                          <label htmlFor="name" className="block text-brand-dark font-medium mb-2">
                              الاسم الكامل <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                                  <i className="fas fa-user"></i>
                              </span>
                              <input type="text" id="name" name="name" defaultValue={old("name")} required autoFocus className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="أدخل اسمك الكامل" />
                          </div>
                      </div>
                      
                      
                      <div>
                          <label htmlFor="email" className="block text-brand-dark font-medium mb-2">
                              البريد الإلكتروني <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                                  <i className="fas fa-envelope"></i>
                              </span>
                              <input type="email" id="email" name="email" defaultValue={old("email")} required className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="example@email.com" />
                          </div>
                      </div>
                      
                      
                      <div>
                          <label htmlFor="phone" className="block text-brand-dark font-medium mb-2">
                              رقم الجوال <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                                  <i className="fas fa-phone"></i>
                              </span>
                              <input type="tel" id="phone" name="phone" defaultValue={old("phone")} required className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="05XXXXXXXX" dir="ltr" />
                          </div>
                      </div>
                      
                      
                      <div>
                          <label htmlFor="password" className="block text-brand-dark font-medium mb-2">
                              كلمة المرور <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                                  <i className="fas fa-lock"></i>
                              </span>
                              <input type="password" id="password" name="password" required className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="••••••••" />
                          </div>
                          <p className="text-xs text-brand-textMuted mt-1">يجب أن تحتوي على 8 أحرف على الأقل</p>
                      </div>
                      
                      
                      <div>
                          <label htmlFor="password_confirmation" className="block text-brand-dark font-medium mb-2">
                              تأكيد كلمة المرور <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-textMuted">
                                  <i className="fas fa-lock"></i>
                              </span>
                              <input type="password" id="password_confirmation" name="password_confirmation" required className="w-full pr-12 pl-4 py-3 rounded-xl border border-gray-200 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="••••••••" />
                          </div>
                      </div>
                      
                      
                      <div className="flex items-start gap-3">
                          <input type="checkbox" name="terms" id="terms" required className="w-5 h-5 mt-0.5 text-brand-gold rounded focus:ring-brand-gold" />
                          <label htmlFor="terms" className="text-sm text-brand-textMuted">
                              أوافق على 
                              <a href={route("terms")} target="_blank" className="text-brand-DEFAULT hover:text-brand-gold underline">الشروط والأحكام</a>
                              و
                              <a href={route("privacy")} target="_blank" className="text-brand-DEFAULT hover:text-brand-gold underline">سياسة الخصوصية</a>
                          </label>
                      </div>
                      
                      
                      <div className="bg-gray-50 rounded-xl p-4 text-center">
                          <p className="text-xs text-gray-500 mb-2">يرجى قراءة الشروط والأحكام قبل الموافقة</p>
                          <div className="flex justify-center gap-4">
                              <a href={route("terms")} target="_blank" className="text-xs text-brand-DEFAULT hover:text-brand-gold flex items-center gap-1">
                                  <i className="fas fa-file-contract"></i>
                                  <span>الشروط والأحكام</span>
                                  <i className="fas fa-external-link-alt text-[10px]"></i>
                              </a>
                              <a href={route("privacy")} target="_blank" className="text-xs text-brand-DEFAULT hover:text-brand-gold flex items-center gap-1">
                                  <i className="fas fa-shield-alt"></i>
                                  <span>سياسة الخصوصية</span>
                                  <i className="fas fa-external-link-alt text-[10px]"></i>
                              </a>
                          </div>
                      </div>
                      
                      
                      <TurnstileWidget view={view} />
                      
                      
                      <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg">
                          <i className="fas fa-user-plus ml-2"></i>
                          إنشاء الحساب
                      </button>
                  </form>
                  
                  
                  <div className="flex items-center gap-4 my-6">
                      <div className="flex-1 h-px bg-gray-200"></div>
                      <span className="text-brand-textMuted text-sm">أو</span>
                      <div className="flex-1 h-px bg-gray-200"></div>
                  </div>
                  
                  
                  <p className="text-center text-brand-textMuted">
                      لديك حساب بالفعل؟
                      <a href={route("login")} className="text-brand-DEFAULT font-bold hover:text-brand-gold">
                          سجل دخولك
                      </a>
                  </p>
              </div>
              
              
              <div className="text-center mt-6">
                  <a href={route("home")} className="text-brand-textMuted hover:text-brand-DEFAULT transition">
                      <i className="fas fa-arrow-right ml-2"></i>
                      العودة للرئيسية
                  </a>
              </div>
          </div>
      </div>
  
  </div>
  );
}
