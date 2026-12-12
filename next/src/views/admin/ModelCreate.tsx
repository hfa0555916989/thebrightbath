// Generated from resources/views/admin/analysis-models/create.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ModelRow } from "@/db/adminModels";

export function AdminModelCreate({ view, action }: { view: View; action: (data: FormData) => Promise<void> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = إضافة نموذج تحليل جديد
  

  return (
  <>
  <div className="max-w-4xl mx-auto space-y-6">
      
      
      <div className="flex items-center gap-4">
          <a href={route("admin.analysis-models.index")} className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition">
              <i className="fas fa-arrow-right"></i>
          </a>
          <div>
              <h1 className="text-2xl font-bold text-brand-dark">إضافة نموذج تحليل جديد</h1>
              <p className="text-brand-textMuted mt-1">ارفع ملف Excel لإنشاء نموذج تفاعلي</p>
          </div>
      </div>
  
      
      <form action={action} className="space-y-6">
          
          
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <i className="fas fa-info-circle text-brand-gold"></i>
                  المعلومات الأساسية
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div className="md:col-span-2">
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                          اسم النموذج <span className="text-red-500">*</span>
                      </label>
                      <input type="text" name="name" id="name" required defaultValue={old("name")} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition" placeholder="مثال: نموذج تحليل الكفاءات القيادية" />
                      {errors.name ? (<>
                      <p className="mt-1 text-sm text-red-600">{errors.name?.[0]}</p>
                      </>) : null}
                  </div>
                  
                  
                  <div className="md:col-span-2">
                      <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                          وصف النموذج
                      </label>
                      <textarea name="description" id="description" rows={3} defaultValue={old("description")} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition resize-none" placeholder="وصف مختصر عن النموذج والغرض منه..." />
                      {errors.description ? (<>
                      <p className="mt-1 text-sm text-red-600">{errors.description?.[0]}</p>
                      </>) : null}
                  </div>
                  
                  
                  <div>
                      <label htmlFor="icon" className="block text-sm font-medium text-gray-700 mb-2">
                          الأيقونة
                      </label>
                      <div className="relative">
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                              <i className="fas fa-icons"></i>
                          </span>
                          <input type="text" name="icon" id="icon" defaultValue={old("icon", "fa-file-alt")} className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition" placeholder="fa-file-alt" />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                          استخدم أيقونات Font Awesome 6 (مثال: fa-chart-bar, fa-users, fa-briefcase)
                      </p>
                  </div>
                  
                  
                  <div>
                      <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-2">
                          اللون
                      </label>
                      <div className="flex gap-2" {...{ "x-data": `{ c: ${JSON.stringify(old("color", "#D4AF37"))} }` }}>
                          <input type="color" name="color" id="color" defaultValue={old("color", "#D4AF37")} {...{ "x-model": "c" }} className="w-14 h-12 rounded-xl border border-gray-200 cursor-pointer" />
                          <input type="text" id="colorText" defaultValue={old("color", "#D4AF37")} {...{ "x-model": "c" }} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition" placeholder="#D4AF37" />
                      </div>
                  </div>
              </div>
          </div>
          
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <i className="fas fa-file-excel text-green-600"></i>
                  ملف Excel
              </h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-brand-gold transition" {...{"x-data": `{ dragover: false, fileName: '' }`, "x-on:dragover.prevent": `dragover = true`, "x-on:dragleave.prevent": `dragover = false`, "x-on:drop.prevent": `dragover = false; $refs.fileInput.files = $event.dataTransfer.files; fileName = $event.dataTransfer.files[0]?.name`, ":class": `{ 'border-brand-gold bg-brand-gold/5': dragover }`}}>
                  
                  <input type="file" name="excel_file" id="excel_file" required accept=".xlsx,.xls,.csv" className="hidden" {...{"x-ref": `fileInput`, "x-on:change": `fileName = $event.target.files[0]?.name`}} />
                  
                  <label htmlFor="excel_file" className="cursor-pointer block">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-file-excel text-3xl text-green-600"></i>
                      </div>
                      <p className="text-gray-700 font-medium mb-2" {...{"x-show": `!fileName`}}>
                          اسحب وأفلت ملف Excel هنا
                      </p>
                      <p className="text-brand-gold font-bold mb-2" {...{"x-show": `fileName`, "x-text": `fileName`}}></p>
                      <p className="text-gray-500 text-sm" {...{"x-show": `!fileName`}}>
                          أو <span className="text-brand-gold font-medium">اضغط للاختيار</span>
                      </p>
                      <p className="text-gray-400 text-xs mt-2">
                          الصيغ المدعومة: xlsx, xls, csv (حد أقصى 10MB)
                      </p>
                  </label>
              </div>
              {errors.excel_file ? (<>
              <p className="mt-2 text-sm text-red-600">{errors.excel_file?.[0]}</p>
              </>) : null}
              
              <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                  <h3 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                      <i className="fas fa-lightbulb"></i>
                      نصائح لأفضل نتيجة
                  </h3>
                  <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                      <li>تأكد أن الصف الأول يحتوي على عناوين الأعمدة</li>
                      <li>استخدم أسماء واضحة ومفهومة للأعمدة</li>
                      <li>تجنب دمج الخلايا قدر الإمكان</li>
                      <li>تأكد من صحة البيانات الرقمية والتواريخ</li>
                  </ul>
              </div>
          </div>
          
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <i className="fas fa-cog text-brand-gold"></i>
                  الإعدادات
              </h2>
              
              <div className="space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_active" value="1" defaultChecked className="w-5 h-5 rounded border-gray-300 text-brand-gold focus:ring-brand-gold" />
                      <div>
                          <span className="font-medium text-gray-900">تفعيل النموذج</span>
                          <p className="text-sm text-gray-500">سيكون النموذج متاحاً للعرض على الموقع</p>
                      </div>
                  </label>
                  
                  <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_featured" value="1" className="w-5 h-5 rounded border-gray-300 text-brand-gold focus:ring-brand-gold" />
                      <div>
                          <span className="font-medium text-gray-900">نموذج مميز</span>
                          <p className="text-sm text-gray-500">سيظهر في القسم المميز على الصفحة الرئيسية</p>
                      </div>
                  </label>
              </div>
          </div>
          
          
          <div className="flex items-center justify-end gap-4">
              <a href={route("admin.analysis-models.index")} className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition">
                  إلغاء
              </a>
              <button type="submit" className="px-8 py-3 bg-brand-gold text-brand-dark rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg flex items-center gap-2">
                  <i className="fas fa-save"></i>
                  حفظ النموذج
              </button>
          </div>
      </form>
  </div>
  </>
  
  );
}
