// Generated from resources/views/client/profile.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { ProfileUser } from "@/db/client";
import { updateProfileAction } from "@/app/(public)/actions";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function ClientProfile({ view, profile }: { view: View; profile: ProfileUser }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = الملف الشخصي
  

  return (
  <>
  <section className="pt-28 pb-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
              <div className="flex justify-between items-center mb-8">
                  <h1 className="text-3xl font-bold text-brand-dark">الملف الشخصي</h1>
                  <a href={route("client.dashboard")} className="text-brand-gold hover:underline">
                      <i className="fas fa-arrow-right ml-1"></i> العودة
                  </a>
              </div>
  
              {flash.success ? (<>
              <div className="bg-green-100 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-6">
                  {flash.success}
              </div>
              </>) : null}
  
              <div className="bg-white rounded-xl shadow-sm p-8">
                  <form action={updateProfileAction}>
                      
                      
  
                      <div className="space-y-6">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل</label>
                              <input type="text" name="name" defaultValue={old("name", profile.name)} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                              {errors.name?.[0] ? (<><p className="text-red-500 text-sm mt-1">{errors.name[0]}</p></>) : null}
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
                              <input type="email" name="email" defaultValue={old("email", profile.email)} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                              {errors.email?.[0] ? (<><p className="text-red-500 text-sm mt-1">{errors.email[0]}</p></>) : null}
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">رقم الجوال</label>
                              <input type="tel" name="phone" defaultValue={old("phone", profile.phone ?? "")} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" dir="ltr" />
                              {errors.phone?.[0] ? (<><p className="text-red-500 text-sm mt-1">{errors.phone[0]}</p></>) : null}
                          </div>
  
                          <hr className="my-6" />
  
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">كلمة المرور الجديدة (اختياري)</label>
                              <input type="password" name="password" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                              <p className="text-xs text-gray-500 mt-1">اتركها فارغة إذا لم ترد تغيير كلمة المرور</p>
                              {errors.password?.[0] ? (<><p className="text-red-500 text-sm mt-1">{errors.password[0]}</p></>) : null}
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">تأكيد كلمة المرور</label>
                              <input type="password" name="password_confirmation" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                          </div>
  
                          <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                              <i className="fas fa-save ml-2"></i>
                              حفظ التغييرات
                          </button>
                      </div>
                  </form>
              </div>
  
              
              <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                  <h3 className="font-bold text-brand-dark mb-4">معلومات الحساب</h3>
                  <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                          <span className="text-gray-500">تاريخ التسجيل:</span>
                          <span>{profile.created_at?.format("Y-m-d")}</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-500">نوع الحساب:</span>
                          <span>{profile.role === "client" ? "عميل" : (profile.role === "counselor" ? "مستشار" : "مدير")}</span>
                      </div>
                  </div>
              </div>
          </div>
      </div>
  </section>
  </>
  
  );
}
