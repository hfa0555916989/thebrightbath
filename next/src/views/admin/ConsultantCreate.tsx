// Generated from resources/views/admin/consultants/create.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";


export function AdminConsultantCreate({ view, createAction }: { view: View; createAction: (data: FormData) => Promise<void> }) {
  const { route, old, errors, flash } = view;
  const hadOld = Object.keys(flash.old ?? {}).length > 0;
  // an unchecked box is not sent back: after a failed save it must stay unchecked
  const isOn = (key: string, saved: boolean) => (hadOld ? flash.old?.[key] === "1" : saved);

  return (
  <>
  <div className="max-w-4xl">
      <form action={createAction} className="space-y-6">
          
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-2">
                  <i className="fas fa-user text-brand-gold"></i>
                  معلومات الحساب
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل *</label>
                      <input type="text" name="name" defaultValue={old("name")} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.name ? (<><p className="text-red-500 text-sm mt-1">{errors.name?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني *</label>
                      <input type="email" name="email" defaultValue={old("email")} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.email ? (<><p className="text-red-500 text-sm mt-1">{errors.email?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم الجوال *</label>
                      <input type="tel" name="phone" defaultValue={old("phone")} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" dir="ltr" />
                      {errors.phone ? (<><p className="text-red-500 text-sm mt-1">{errors.phone?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">صورة المستشار</label>
                      <input type="file" name="photo" accept="image/*" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.photo ? (<><p className="text-red-500 text-sm mt-1">{errors.photo?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">كلمة المرور *</label>
                      <input type="password" name="password" required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.password ? (<><p className="text-red-500 text-sm mt-1">{errors.password?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">تأكيد كلمة المرور *</label>
                      <input type="password" name="password_confirmation" required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                  </div>
              </div>
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-2">
                  <i className="fas fa-briefcase text-brand-gold"></i>
                  معلومات التخصص
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">التخصص (بالإنجليزية) *</label>
                      <input type="text" name="specialization" defaultValue={old("specialization")} required placeholder="Career Counseling" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.specialization ? (<><p className="text-red-500 text-sm mt-1">{errors.specialization?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">التخصص (بالعربية) *</label>
                      <input type="text" name="specialization_ar" defaultValue={old("specialization_ar")} required placeholder="الإرشاد المهني" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.specialization_ar ? (<><p className="text-red-500 text-sm mt-1">{errors.specialization_ar?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">سنوات الخبرة *</label>
                      <input type="number" name="experience_years" defaultValue={old("experience_years", "0")} min={0} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.experience_years ? (<><p className="text-red-500 text-sm mt-1">{errors.experience_years?.[0]}</p></>) : null}
                  </div>
                  <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">نبذة عن المستشار (بالعربية)</label>
                      <textarea name="bio_ar" rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" defaultValue={old("bio_ar")} />
                      {errors.bio_ar ? (<><p className="text-red-500 text-sm mt-1">{errors.bio_ar?.[0]}</p></>) : null}
                  </div>
                  <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">نبذة عن المستشار (بالإنجليزية)</label>
                      <textarea name="bio" rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" dir="ltr" defaultValue={old("bio")} />
                      {errors.bio ? (<><p className="text-red-500 text-sm mt-1">{errors.bio?.[0]}</p></>) : null}
                  </div>
              </div>
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-2">
                  <i className="fas fa-money-bill-wave text-brand-gold"></i>
                  الأسعار
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">سعر 30 دقيقة (ر.س) *</label>
                      <input type="number" name="price_per_30_min" defaultValue={old("price_per_30_min", "115")} min={0} step={0.01} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.price_per_30_min ? (<><p className="text-red-500 text-sm mt-1">{errors.price_per_30_min?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">سعر 60 دقيقة (ر.س) *</label>
                      <input type="number" name="price_per_60_min" defaultValue={old("price_per_60_min", "200")} min={0} step={0.01} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.price_per_60_min ? (<><p className="text-red-500 text-sm mt-1">{errors.price_per_60_min?.[0]}</p></>) : null}
                  </div>
              </div>
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-2">
                  <i className="fas fa-cog text-brand-gold"></i>
                  الإعدادات
              </h3>
              <div className="flex flex-wrap gap-6">
                  <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_active" value="1" defaultChecked={isOn("is_active", true)} className="w-5 h-5 text-brand-gold rounded focus:ring-brand-gold" />
                      <span>تفعيل المستشار</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_featured" value="1" defaultChecked={isOn("is_featured", false)} className="w-5 h-5 text-brand-gold rounded focus:ring-brand-gold" />
                      <span>مستشار مميز</span>
                  </label>
              </div>
          </div>
  
          
          <div className="flex gap-4">
              <button type="submit" className="bg-brand-gold text-brand-dark px-8 py-3 rounded-xl font-medium hover:bg-brand-goldDeep transition">
                  <i className="fas fa-save ml-2"></i>
                  حفظ المستشار
              </button>
              <a href={route("admin.consultants.index")} className="bg-gray-200 text-gray-700 px-8 py-3 rounded-xl font-medium hover:bg-gray-300 transition">
                  إلغاء
              </a>
          </div>
      </form>
  </div>
  </>
  
  );
}
