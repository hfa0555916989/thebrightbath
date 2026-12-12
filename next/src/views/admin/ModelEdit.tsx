// Generated from resources/views/admin/analysis-models/edit.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ModelRow } from "@/db/adminModels";
import { diffForHumans } from "@/views/diff";

export function AdminModelEdit({ view, model }: { view: View; model: ModelRow }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  

  return (
  <>
  <div className="max-w-4xl mx-auto space-y-6">
      
      
      <div className="flex items-center gap-4">
          <a href={route("admin.analysis-models.index")} className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition">
              <i className="fas fa-arrow-right"></i>
          </a>
          <div>
              <h1 className="text-2xl font-bold text-brand-dark">تعديل النموذج</h1>
              <p className="text-brand-textMuted mt-1">{model.name}</p>
          </div>
      </div>
  
      
      <form action={route("admin.analysis-models.update", { analysis_model: model.id })} method="POST" encType="multipart/form-data" className="space-y-6">
          <input type="hidden" name="_method" value="PUT" />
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
                      <input type="text" name="name" id="name" required defaultValue={old("name", model.name)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition" />
                      {errors.name ? (<>
                      <p className="mt-1 text-sm text-red-600">{errors.name?.[0]}</p>
                      </>) : null}
                  </div>
                  
                  
                  <div className="md:col-span-2">
                      <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                          وصف النموذج
                      </label>
                      <textarea name="description" id="description" rows={3} defaultValue={old("description", model.description ?? "")} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition resize-none" />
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
                              <i className={`fas ${model.icon}`}></i>
                          </span>
                          <input type="text" name="icon" id="icon" defaultValue={old("icon", model.icon)} className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition" />
                      </div>
                  </div>
                  
                  
                  <div>
                      <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-2">
                          اللون
                      </label>
                      <div className="flex gap-2" {...{ "x-data": `{ c: ${JSON.stringify(old("color", model.color))} }` }}>
                          <input type="color" name="color" id="color" defaultValue={old("color", model.color)} {...{ "x-model": "c" }} className="w-14 h-12 rounded-xl border border-gray-200 cursor-pointer" />
                          <input type="text" id="colorText" defaultValue={old("color", model.color)} {...{ "x-model": "c" }} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition" />
                      </div>
                  </div>
              </div>
          </div>
          
          
          {model.file_path ? (<>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="fas fa-file-excel text-green-600"></i>
                  الملف الحالي
              </h2>
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-xl">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-file-excel text-2xl text-green-600"></i>
                  </div>
                  <div className="flex-1">
                      <p className="font-medium text-gray-900">{model.original_file_name}</p>
                      <p className="text-sm text-gray-500">
                          {model.column_count} عمود
                          •
                          {model.row_count} صف
                      </p>
                  </div>
              </div>
          </div>
          </>) : null}
          
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <i className="fas fa-upload text-brand-gold"></i>
                  تحديث ملف Excel
              </h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-brand-gold transition" {...{"x-data": `{ dragover: false, fileName: '' }`, "x-on:dragover.prevent": `dragover = true`, "x-on:dragleave.prevent": `dragover = false`, "x-on:drop.prevent": `dragover = false; $refs.fileInput.files = $event.dataTransfer.files; fileName = $event.dataTransfer.files[0]?.name`, ":class": `{ 'border-brand-gold bg-brand-gold/5': dragover }`}}>
                  
                  <input type="file" name="excel_file" id="excel_file" accept=".xlsx,.xls,.csv" className="hidden" {...{"x-ref": `fileInput`, "x-on:change": `fileName = $event.target.files[0]?.name`}} />
                  
                  <label htmlFor="excel_file" className="cursor-pointer block">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-cloud-upload-alt text-3xl text-gray-400"></i>
                      </div>
                      <p className="text-gray-700 font-medium mb-2" {...{"x-show": `!fileName`}}>
                          اختياري: ارفع ملف جديد لتحديث البيانات
                      </p>
                      <p className="text-brand-gold font-bold mb-2" {...{"x-show": `fileName`, "x-text": `fileName`}}></p>
                      <p className="text-gray-500 text-sm" {...{"x-show": `!fileName`}}>
                          <span className="text-brand-gold font-medium">اضغط للاختيار</span> أو اسحب وأفلت
                      </p>
                  </label>
              </div>
              {errors.excel_file ? (<>
              <p className="mt-2 text-sm text-red-600">{errors.excel_file?.[0]}</p>
              </>) : null}
          </div>
          
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <i className="fas fa-cog text-brand-gold"></i>
                  الإعدادات
              </h2>
              
              <div className="space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_active" value="1" defaultChecked={model.is_active} className="w-5 h-5 rounded border-gray-300 text-brand-gold focus:ring-brand-gold" />
                      <div>
                          <span className="font-medium text-gray-900">تفعيل النموذج</span>
                          <p className="text-sm text-gray-500">سيكون النموذج متاحاً للعرض على الموقع</p>
                      </div>
                  </label>
                  
                  <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="is_featured" value="1" defaultChecked={model.is_featured} className="w-5 h-5 rounded border-gray-300 text-brand-gold focus:ring-brand-gold" />
                      <div>
                          <span className="font-medium text-gray-900">نموذج مميز</span>
                          <p className="text-sm text-gray-500">سيظهر في القسم المميز على الصفحة الرئيسية</p>
                      </div>
                  </label>
              </div>
          </div>
          
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="fas fa-chart-line text-brand-gold"></i>
                  الإحصائيات
              </h2>
              <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-blue-600">{numberFormat(model.views_count)}</div>
                      <div className="text-sm text-gray-500">مشاهدة</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-purple-600">{numberFormat(model.downloads_count)}</div>
                      <div className="text-sm text-gray-500">تحميل</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-gray-600">{diffForHumans(model.created_at_date)}</div>
                      <div className="text-sm text-gray-500">تاريخ الإنشاء</div>
                  </div>
              </div>
          </div>
          
          
          <div className="flex items-center justify-between">
              <button type="submit" form="delete-model" className="px-6 py-3 border border-red-300 rounded-xl text-red-600 font-medium hover:bg-red-50 transition flex items-center gap-2">
                  <i className="fas fa-trash"></i>
                  حذف النموذج
              </button>
              
              <div className="flex items-center gap-4">
                  <a href={route("admin.analysis-models.index")} className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition">
                      إلغاء
                  </a>
                  <button type="submit" className="px-8 py-3 bg-brand-gold text-brand-dark rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg flex items-center gap-2">
                      <i className="fas fa-save"></i>
                      حفظ التعديلات
                  </button>
              </div>
          </div>
      </form>
      <form id="delete-model" action={route("admin.analysis-models.destroy", { analysis_model: model.id })} method="POST" {...{ "x-data": "", "x-on:submit": "if (!confirm('هل أنت متأكد من حذف هذا النموذج نهائياً؟')) $event.preventDefault()" }}>
          <input type="hidden" name="_method" value="DELETE" />
      </form>
  </div>
  </>
  
  );
}
