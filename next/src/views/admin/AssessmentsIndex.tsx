// Generated from resources/views/admin/assessments/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AssessmentRow } from "@/db/adminAssessments";
import { strLimit } from "@/views/helpers";

export function AdminAssessmentsIndex({ view, assessments }: { view: View; assessments: AssessmentRow[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = إدارة الاختبارات
  // @section(header) = إدارة الاختبارات
  

  return (
  <>
  
  
  <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">إدارة الاختبارات</h2>
              <p className="text-brand-textMuted mt-1">إدارة اختبارات الميول المهنية</p>
          </div>
          <a href={route("admin.assessments.create")} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold text-brand-dark rounded-lg hover:bg-brand-goldDeep transition font-medium">
              <i className="fas fa-plus"></i>
              <span>إضافة اختبار</span>
          </a>
      </div>
  
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">إجمالي الاختبارات</p>
                      <p className="text-3xl font-bold text-brand-dark mt-1">5</p>
                  </div>
                  <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                      <i className="fas fa-clipboard-list text-brand-gold text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">اختبارات نشطة</p>
                      <p className="text-3xl font-bold text-green-600 mt-1">5</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-check-circle text-green-600 text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">إجمالي الأسئلة</p>
                      <p className="text-3xl font-bold text-blue-600 mt-1">200+</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-question-circle text-blue-600 text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">محاولات هذا الشهر</p>
                      <p className="text-3xl font-bold text-brand-dark mt-1">--</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-users text-purple-600 text-xl"></i>
                  </div>
              </div>
          </div>
      </div>
  
      
      <div className="bg-white rounded-xl shadow-sm border border-brand-border overflow-hidden">
          <div className="p-6 border-b border-brand-border">
              <h3 className="text-lg font-bold text-brand-dark">قائمة الاختبارات</h3>
          </div>
          
          <div className="overflow-x-auto">
              <table className="w-full">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الاختبار</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">النوع</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الأسئلة</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">المحاولات</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الحالة</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الإجراءات</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                      {assessments.map((assessment, index) => (<Fragment key={index}>
                      <tr className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                  {assessment?.image ? (<>
                                  <img src={assessment?.image_url} alt={assessment?.name} className="w-10 h-10 object-cover rounded-lg border border-brand-border" />
                                  </>) : (<>
                                  <div className="w-10 h-10 bg-brand-gold/20 rounded-lg flex items-center justify-center">
                                      <i className={`fas ${assessment?.icon ?? "fa-clipboard-list"} text-brand-gold`}></i>
                                  </div>
                                  </>)}
                                  <div>
                                      <p className="font-medium text-brand-dark">{assessment?.name}</p>
                                      <p className="text-sm text-brand-textMuted">{strLimit(assessment.description, 40)}</p>
                                  </div>
                              </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-brand-textMuted">{assessment?.type ?? "—"}</td>
                          <td className="px-6 py-4 text-sm text-brand-dark font-medium">{assessment?.questions_count} سؤال</td>
                          <td className="px-6 py-4 text-sm text-brand-dark">{assessment?.attempts_count}</td>
                          <td className="px-6 py-4">
                              {assessment?.is_active ? (<>
                              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">نشط</span>
                              </>) : (<>
                              <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-medium">معطّل</span>
                              </>)}
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex gap-2">
                                  <a href={route("admin.assessments.edit", { assessment: assessment.id })} className="p-2 text-gray-400 hover:text-brand-primary transition" title="تعديل">
                                      <i className="fas fa-edit"></i>
                                  </a>
                                  <a href={route("assessments.show", { slug: assessment?.slug })} target="_blank" className="p-2 text-gray-400 hover:text-brand-gold transition" title="معاينة">
                                      <i className="fas fa-eye"></i>
                                  </a>
                              </div>
                          </td>
                      </tr>
                      </Fragment>))}
                  </tbody>
              </table>
          </div>
      </div>
  
      
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex gap-4">
              <div className="flex-shrink-0">
                  <i className="fas fa-info-circle text-blue-600 text-xl"></i>
              </div>
              <div>
                  <h4 className="font-bold text-blue-800 mb-2">معلومات</h4>
                  <p className="text-blue-700 text-sm">
                      الاختبارات المعروضة هي اختبارات مُعدة مسبقاً ومبنية على نظريات علمية معتمدة في الإرشاد المهني.
                      يمكنك مراجعة نتائج المستخدمين من صفحة <a href={route("admin.attempts.index")} className="underline font-medium">نتائج الاختبارات</a>.
                  </p>
              </div>
          </div>
      </div>
  </div>
  </>
  
  );
}
