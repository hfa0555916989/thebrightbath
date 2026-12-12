// Generated from resources/views/admin/book-chapters/create.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function AdminChapterCreate({ view, createAction }: { view: View; createAction: (data: FormData) => Promise<void> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = إضافة فصل جديد
  // @section(header) = إضافة فصل جديد
  

  return (
  <>
  <div className="space-y-6">
      
      <div className="flex items-center gap-4">
          <a href={route("admin.book-chapters.index")} className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition">
              <i className="fas fa-arrow-right text-gray-600"></i>
          </a>
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">إضافة فصل جديد</h2>
              <p className="text-brand-textMuted mt-1">أضف فصل جديد للكتاب المهني</p>
          </div>
      </div>
  
      
      <form action={createAction} className="space-y-6">
          
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">معلومات الفصل</h3>
                      
                      <div className="space-y-6">
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">عنوان الفصل <span className="text-red-500">*</span></label>
                              <input type="text" name="title" required className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" placeholder="مثال: الفصل الأول - مقدمة في الإرشاد المهني" />
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الوصف المختصر</label>
                              <textarea name="description" rows={3} className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20 resize-none" placeholder="وصف مختصر لمحتوى الفصل..."></textarea>
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">محتوى الفصل <span className="text-red-500">*</span></label>
                              <textarea name="content" rows={15} required className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" placeholder="اكتب محتوى الفصل هنا..."></textarea>
                              <p className="text-xs text-brand-textMuted mt-2">يمكنك استخدام HTML للتنسيق</p>
                          </div>
                      </div>
                  </div>
              </div>
  
              
              <div className="space-y-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">إعدادات النشر</h3>
                      
                      <div className="space-y-4">
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الحالة</label>
                              <select name="status" className="w-full px-4 py-2 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20">
                                  <option value="draft">مسودة</option>
                                  <option value="published">منشور</option>
                              </select>
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">ترتيب الفصل</label>
                              <input type="number" name="order" defaultValue={1} min={1} className="w-full px-4 py-2 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" />
                          </div>
  
                          <div>
                              <label className="flex items-center gap-3 cursor-pointer">
                                  <input type="checkbox" name="is_free" className="w-5 h-5 rounded text-brand-gold focus:ring-brand-gold/20" />
                                  <span className="text-sm text-brand-dark">فصل مجاني</span>
                              </label>
                              <p className="text-xs text-brand-textMuted mt-1 mr-8">السماح بقراءة الفصل بدون تسجيل</p>
                          </div>
                      </div>
                  </div>
  
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">صورة الغلاف</h3>
                      
                      <div className="border-2 border-dashed border-brand-border rounded-lg p-6 text-center">
                          <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-3"></i>
                          <p className="text-sm text-brand-textMuted mb-2">اسحب الصورة هنا أو</p>
                          <label className="inline-block px-4 py-2 bg-brand-light text-brand-dark rounded-lg cursor-pointer hover:bg-gray-200 transition">
                              <span>اختر صورة</span>
                              <input type="file" name="cover" accept="image/*" className="hidden" />
                          </label>
                      </div>
                  </div>
  
                  
                  <div className="flex gap-3">
                      <button type="submit" className="flex-1 bg-brand-gold text-brand-dark py-3 rounded-lg font-bold hover:bg-brand-goldDeep transition">
                          <i className="fas fa-save ml-2"></i>
                          حفظ الفصل
                      </button>
                  </div>
              </div>
          </div>
      </form>
  </div>
  </>
  
  );
}
