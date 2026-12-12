// Generated from resources/views/admin/consultants/edit.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AdminConsultant } from "@/db/adminConsultants";

export function AdminConsultantEdit({ view, consultant, platformRate }: { view: View; consultant: AdminConsultant; platformRate: number }) {
  const { route, old, errors, flash } = view;
  const hadOld = Object.keys(flash.old ?? {}).length > 0;
  // an unchecked box is not sent back: after a failed save it must stay unchecked
  const isOn = (key: string, saved: boolean) => (hadOld ? flash.old?.[key] === "1" : saved);

  return (
  <>
  <div className="max-w-4xl">
      <form action={route("admin.consultants.update", { consultant: consultant.id })} method="POST" encType="multipart/form-data" className="space-y-6">
          <input type="hidden" name="_method" value="PUT" />
          
          
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-2">
                  <i className="fas fa-user text-brand-gold"></i>
                  معلومات الحساب
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل *</label>
                      <input type="text" name="name" defaultValue={old("name", String(consultant.user?.name ?? ""))} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.name ? (<><p className="text-red-500 text-sm mt-1">{errors.name?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني *</label>
                      <input type="email" name="email" defaultValue={old("email", String(consultant.user?.email ?? ""))} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.email ? (<><p className="text-red-500 text-sm mt-1">{errors.email?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم الجوال *</label>
                      <input type="tel" name="phone" defaultValue={old("phone", String(consultant.user?.phone ?? ""))} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" dir="ltr" />
                      {errors.phone ? (<><p className="text-red-500 text-sm mt-1">{errors.phone?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">صورة المستشار</label>
                      {consultant.photo ? (<>
                          <div className="mb-2">
                              <img src={consultant.photo_url} className="w-20 h-20 rounded-full object-cover" />
                          </div>
                      </>) : null}
                      <input type="file" name="photo" accept="image/*" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.photo ? (<><p className="text-red-500 text-sm mt-1">{errors.photo?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">كلمة المرور الجديدة</label>
                      <input type="password" name="password" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      <p className="text-xs text-gray-500 mt-1">اتركها فارغة إذا لم ترد التغيير</p>
                      {errors.password ? (<><p className="text-red-500 text-sm mt-1">{errors.password?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">تأكيد كلمة المرور</label>
                      <input type="password" name="password_confirmation" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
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
                      <input type="text" name="specialization" defaultValue={old("specialization", String(consultant.specialization ?? ""))} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.specialization ? (<><p className="text-red-500 text-sm mt-1">{errors.specialization?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">التخصص (بالعربية) *</label>
                      <input type="text" name="specialization_ar" defaultValue={old("specialization_ar", String(consultant.specialization_ar ?? ""))} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.specialization_ar ? (<><p className="text-red-500 text-sm mt-1">{errors.specialization_ar?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">سنوات الخبرة *</label>
                      <input type="number" name="experience_years" defaultValue={old("experience_years", String(consultant.experience_years ?? ""))} min={0} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      {errors.experience_years ? (<><p className="text-red-500 text-sm mt-1">{errors.experience_years?.[0]}</p></>) : null}
                  </div>
                  <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">نبذة بالعربية</label>
                      <textarea name="bio_ar" rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" defaultValue={old("bio_ar", String(consultant.bio_ar ?? ""))} />
                  </div>
                  <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">نبذة بالإنجليزية</label>
                      <textarea name="bio" rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" dir="ltr" defaultValue={old("bio", String(consultant.bio ?? ""))} />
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
                      <input type="number" name="price_per_30_min" defaultValue={old("price_per_30_min", String(consultant.price_per_30_min ?? ""))} min={0} step={0.01} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">سعر 60 دقيقة (ر.س) *</label>
                      <input type="number" name="price_per_60_min" defaultValue={old("price_per_60_min", String(consultant.price_per_60_min ?? ""))} min={0} step={0.01} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                  </div>
              </div>
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-2">
                  <i className="fas fa-university text-green-600"></i>
                  البيانات البنكية
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">اسم البنك</label>
                      <input type="text" value={consultant.bank_name ?? "غير محدد"} disabled className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-600" />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">اسم صاحب الحساب</label>
                      <input type="text" value={consultant.bank_account_name ?? "غير محدد"} disabled className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-600" />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم الحساب</label>
                      <input type="text" value={consultant.bank_account_number ?? "غير محدد"} disabled className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-600" dir="ltr" />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم الآيبان (IBAN)</label>
                      <input type="text" value={consultant.bank_iban ?? "غير محدد"} disabled className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-600" dir="ltr" />
                  </div>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                  <i className="fas fa-info-circle ml-1"></i>
                  يتم تحديث البيانات البنكية من قبل المستشار نفسه من لوحة تحكمه
              </p>
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-2">
                  <i className="fas fa-percent text-brand-gold"></i>
                  نسبة العمولة
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">نسبة عمولة الإدارة (%)</label>
                      <input type="number" name="commission_rate" defaultValue={old("commission_rate", consultant.commission_rate === null ? "" : String(consultant.commission_rate))} placeholder={String(platformRate)} min={0} max={100} step={0.1} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                      <p className="text-xs text-gray-500 mt-1">نسبة الخصم من أرباح المستشار. اتركها فارغة لاستخدام النسبة العامة ({platformRate}%)</p>
                      {errors.commission_rate ? (<><p className="text-red-500 text-sm mt-1">{errors.commission_rate?.[0]}</p></>) : null}
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">نسبة المستشار</label>
                      <div className="px-4 py-3 border border-gray-200 rounded-xl bg-green-50 text-green-700 font-bold">
                          {100 - (consultant.commission_rate ?? platformRate)}%
                      </div>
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
                      <input type="checkbox" name="is_active" value="1" defaultChecked={isOn("is_active", consultant.is_active)} className="w-5 h-5 text-brand-gold rounded focus:ring-brand-gold" />
                      <span>تفعيل المستشار</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_featured" value="1" defaultChecked={isOn("is_featured", consultant.is_featured)} className="w-5 h-5 text-brand-gold rounded focus:ring-brand-gold" />
                      <span>مستشار مميز</span>
                  </label>
              </div>
          </div>
  
          
          <div className="flex gap-4">
              <button type="submit" className="bg-brand-gold text-brand-dark px-8 py-3 rounded-xl font-medium hover:bg-brand-goldDeep transition">
                  <i className="fas fa-save ml-2"></i>
                  حفظ التعديلات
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
