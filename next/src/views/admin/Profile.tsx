// Generated from resources/views/admin/profile.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ProfileUser } from "@/db/client";

export function AdminProfile({ view, profile, saveAction }: { view: View; profile: ProfileUser; saveAction: (data: FormData) => Promise<void> }) {
  const { flash } = view;
  const user = profile;

  return (
  <>
  <div className="max-w-4xl mx-auto space-y-6">
      
      <div>
          <h2 className="text-2xl font-bold text-brand-dark">الملف الشخصي</h2>
          <p className="text-brand-textMuted mt-1">إدارة معلومات حسابك وتحديث بياناتك</p>
      </div>
  
      {flash.success ? (<>
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2">
              <i className="fas fa-check-circle"></i>
              {flash.success}
          </div>
      </>) : null}
  
      
      <form action={saveAction} className="space-y-6">
          
          
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-6">معلومات الحساب</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-brand-dark mb-2">الاسم</label>
                      <input type="text" name="name" defaultValue={user.name} required className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" />
                  </div>
                  
                  <div>
                      <label className="block text-sm font-medium text-brand-dark mb-2">البريد الإلكتروني</label>
                      <input type="email" name="email" defaultValue={user.email} required className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" />
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-6">تغيير كلمة المرور</h3>
              <p className="text-brand-textMuted text-sm mb-4">اتركها فارغة إذا لم ترغب في تغييرها</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-brand-dark mb-2">كلمة المرور الجديدة</label>
                      <input type="password" name="password" className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" placeholder="••••••••" />
                  </div>
                  
                  <div>
                      <label className="block text-sm font-medium text-brand-dark mb-2">تأكيد كلمة المرور</label>
                      <input type="password" name="password_confirmation" className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" placeholder="••••••••" />
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark mb-6">معلومات الحساب</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                  <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-brand-textMuted mb-1">نوع الحساب</p>
                      <p className="font-bold text-brand-dark">
                          {user?.role === "admin" ? (<>
                              <span className="text-brand-gold">مدير النظام</span>
                          </>) : user?.role === "counselor" ? (<>
                              <span className="text-green-600">مستشار</span>
                          </>) : (<>
                              <span>عميل</span>
                          </>)}
                      </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-brand-textMuted mb-1">تاريخ التسجيل</p>
                      <p className="font-bold text-brand-dark">{user?.created_at?.format("Y/m/d")}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-brand-textMuted mb-1">آخر تحديث</p>
                      <p className="font-bold text-brand-dark">{user?.updated_at?.format("Y/m/d")}</p>
                  </div>
              </div>
          </div>
  
          <div className="flex justify-end">
              <button type="submit" className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-6 py-3 rounded-lg font-bold hover:bg-brand-goldDeep transition">
                  <i className="fas fa-save"></i>
                  <span>حفظ التغييرات</span>
              </button>
          </div>
      </form>
  </div>
  </>
  
  );
}
