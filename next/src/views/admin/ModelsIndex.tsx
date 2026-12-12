// Generated from resources/views/admin/analysis-models/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { strLimit } from "@/views/helpers";
import type { ModelRow } from "@/db/adminModels";

export function AdminModelsIndex({ view, models }: { view: View; models: ModelRow[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = نماذج التحليل الوظيفي والكفاءات
  

  return (
  <>
  <div className="space-y-6">
      
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
              <h1 className="text-2xl font-bold text-brand-dark">نماذج التحليل الوظيفي والكفاءات</h1>
              <p className="text-brand-textMuted mt-1">إدارة النماذج التفاعلية من ملفات Excel</p>
          </div>
          <a href={route("admin.analysis-models.create")} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-6 py-3 rounded-xl font-bold hover:bg-brand-goldDeep transition shadow-lg">
              <i className="fas fa-plus"></i>
              إضافة نموذج جديد
          </a>
      </div>
  
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                      <i className="fas fa-table text-brand-gold text-xl"></i>
                  </div>
                  <div>
                      <div className="text-2xl font-bold text-gray-900">{models.length}</div>
                      <div className="text-gray-500 text-sm">إجمالي النماذج</div>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-check-circle text-green-600 text-xl"></i>
                  </div>
                  <div>
                      <div className="text-2xl font-bold text-gray-900">{models.filter((m) => m.is_active).length}</div>
                      <div className="text-gray-500 text-sm">نماذج مفعّلة</div>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-eye text-blue-600 text-xl"></i>
                  </div>
                  <div>
                      <div className="text-2xl font-bold text-gray-900">{numberFormat(models.reduce((n, m) => n + m.views_count, 0))}</div>
                      <div className="text-gray-500 text-sm">إجمالي المشاهدات</div>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-download text-purple-600 text-xl"></i>
                  </div>
                  <div>
                      <div className="text-2xl font-bold text-gray-900">{numberFormat(models.reduce((n, m) => n + m.downloads_count, 0))}</div>
                      <div className="text-gray-500 text-sm">إجمالي التحميلات</div>
                  </div>
              </div>
          </div>
      </div>
  
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                  <i className="fas fa-list text-brand-gold"></i>
                  قائمة النماذج
              </h2>
          </div>
          
          {models.length > 0 ? (<>
          <div className="overflow-x-auto">
              <table className="w-full">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">النموذج</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">الحالة</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">الملف</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">الإحصائيات</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">تاريخ الإنشاء</th>
                          <th className="px-6 py-4 text-center text-sm font-medium text-gray-600">الإجراءات</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                      {models.map((model, index) => (<Fragment key={index}>
                      <tr className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={cssObject(`background-color: ${model.color}20;`)}>
                                      <i className={`fas ${model.icon} text-xl`} style={cssObject(`color: ${model.color};`)}></i>
                                  </div>
                                  <div>
                                      <div className="font-bold text-gray-900">{model.name}</div>
                                      <div className="text-sm text-gray-500">{strLimit(model.description, 50)}</div>
                                  </div>
                              </div>
                          </td>
                          <td className="px-6 py-4">
                              <form action={route("admin.analysis-models.toggle-active", { analysisModel: model.id })} method="POST" className="inline">
                                  <input type="hidden" name="_method" value="PATCH" />
                                  <button type="submit" className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition
                                      ${model.is_active ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                                      <i className={`fas ${model.is_active ? "fa-check" : "fa-times"}`}></i>
                                      {model.is_active ? "مفعّل" : "معطّل"}
                                  </button>
                              </form>
                              {model.is_featured ? (<>
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-brand-gold/20 text-brand-goldDeep mr-1">
                                  <i className="fas fa-star"></i> مميز
                              </span>
                              </>) : null}
                          </td>
                          <td className="px-6 py-4">
                              <div className="text-sm text-gray-600">
                                  <i className="fas fa-file-excel text-green-600 ml-1"></i>
                                  {model.original_file_name ?? "لا يوجد ملف"}
                              </div>
                              {model.has_data ? (<>
                              <div className="text-xs text-gray-400 mt-1">
                                  {model.row_count} صف
                              </div>
                              </>) : null}
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <span title="المشاهدات">
                                      <i className="fas fa-eye text-blue-500 ml-1"></i>
                                      {numberFormat(model.views_count)}
                                  </span>
                                  <span title="التحميلات">
                                      <i className="fas fa-download text-purple-500 ml-1"></i>
                                      {numberFormat(model.downloads_count)}
                                  </span>
                              </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                              {model.created_at.format("Y/m/d")}
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                  <a href={route("analysis-models.show", { model: model.slug })} target="_blank" className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200 transition" title="معاينة">
                                      <i className="fas fa-external-link-alt"></i>
                                  </a>
                                  <a href={route("admin.analysis-models.edit", { analysis_model: model.id })} className="w-9 h-9 rounded-lg bg-brand-gold/20 text-brand-goldDeep flex items-center justify-center hover:bg-brand-gold/30 transition" title="تعديل">
                                      <i className="fas fa-edit"></i>
                                  </a>
                                  <form action={route("admin.analysis-models.destroy", { analysis_model: model.id })} method="POST" className="inline" {...{ "x-data": "", "x-on:submit": "if (!confirm('هل أنت متأكد من حذف هذا النموذج؟')) $event.preventDefault()" }}>
                                      <input type="hidden" name="_method" value="DELETE" />
                                      <button type="submit" className="w-9 h-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200 transition" title="حذف">
                                          <i className="fas fa-trash"></i>
                                      </button>
                                  </form>
                              </div>
                          </td>
                      </tr>
                      </Fragment>))}
                  </tbody>
              </table>
          </div>
          </>) : (<>
          <div className="p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-table text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد نماذج بعد</h3>
              <p className="text-gray-500 mb-6">ابدأ بإضافة نموذج جديد من ملف Excel</p>
              <a href={route("admin.analysis-models.create")} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-6 py-3 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                  <i className="fas fa-plus"></i>
                  إضافة نموذج جديد
              </a>
          </div>
          </>)}
      </div>
  </div>
  </>
  
  );
}
