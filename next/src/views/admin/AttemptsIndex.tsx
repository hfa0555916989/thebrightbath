// Generated from resources/views/admin/attempts/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AttemptFilters, AttemptRow, AttemptStats } from "@/db/adminAssessments";
import type { Page } from "@/db/consultations";
import { Pagination } from "@/views/Pagination";
import { digits } from "@/views/helpers";

export function AdminAttemptsIndex({
  view,
  attempts: page,
  stats,
  assessmentTypes,
  query,
  deleteAction,
}: {
  view: View;
  attempts: Page<AttemptRow>;
  stats: AttemptStats;
  assessmentTypes: [string, string][];
  query: AttemptFilters;
  deleteAction: (id: number, data: FormData) => Promise<void>;
}) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const attempts = page.items;
  const request = (key: keyof AttemptFilters) => query[key] ?? "";
  const queryString = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => Boolean(e[1]))).toString();
  

  return (
  <>
  <div className="space-y-6">
      
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
              <h1 className="text-2xl font-bold text-gray-900">نتائج الاختبارات</h1>
              <p className="text-gray-600 mt-1">جميع نتائج اختبارات الميول المهنية</p>
          </div>
          <a href={route("admin.attempts.export") + (queryString ? `?${queryString}` : "")} className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition">
              <i className="fas fa-file-excel"></i>
              <span>تصدير Excel</span>
          </a>
      </div>
  
      
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-brand-DEFAULT">{stats["total"]}</div>
              <div className="text-gray-500 text-sm">إجمالي النتائج</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-green-600">{stats["today"]}</div>
              <div className="text-gray-500 text-sm">اليوم</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-blue-600">{stats["this_week"]}</div>
              <div className="text-gray-500 text-sm">هذا الأسبوع</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-purple-600">{stats["this_month"]}</div>
              <div className="text-gray-500 text-sm">هذا الشهر</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-yellow-600">{stats["new"]}</div>
              <div className="text-gray-500 text-sm">جديد</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-gray-600">{stats["reviewed"]}</div>
              <div className="text-gray-500 text-sm">تمت المراجعة</div>
          </div>
      </div>
  
      
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <form action={route("admin.attempts.index")} method="GET" className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div>
                  <label className="block text-sm text-gray-600 mb-1">بحث</label>
                  <input type="text" name="search" defaultValue={request("search")} placeholder="اسم، بريد، نتيجة..." className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold" />
              </div>
              <div>
                  <label className="block text-sm text-gray-600 mb-1">نوع الاختبار</label>
                  <select name="assessment" className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold">
                      <option value="">الكل</option>
                      {assessmentTypes.map(([slug, name]) => (<Fragment key={slug}>
                          <option value={slug} selected={request("assessment") === slug}>{name}</option>
                      </Fragment>))}
                  </select>
              </div>
              <div>
                  <label className="block text-sm text-gray-600 mb-1">الحالة</label>
                  <select name="status" className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold">
                      <option value="">الكل</option>
                      <option value="completed" selected={request("status") === "completed"}>جديد</option>
                      <option value="viewed" selected={request("status") === "viewed"}>تم الاطلاع</option>
                      <option value="reviewed" selected={request("status") === "reviewed"}>تمت المراجعة</option>
                  </select>
              </div>
              <div>
                  <label className="block text-sm text-gray-600 mb-1">من تاريخ</label>
                  <input type="date" name="from_date" defaultValue={request("from_date")} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold" />
              </div>
              <div>
                  <label className="block text-sm text-gray-600 mb-1">إلى تاريخ</label>
                  <input type="date" name="to_date" defaultValue={request("to_date")} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold" />
              </div>
              <div className="flex items-end gap-2">
                  <button type="submit" className="flex-1 bg-brand-DEFAULT text-white px-4 py-2 rounded-lg hover:bg-brand-dark transition">
                      <i className="fas fa-search"></i>
                  </button>
                  <a href={route("admin.attempts.index")} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition">
                      <i className="fas fa-times"></i>
                  </a>
              </div>
          </form>
      </div>
  
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
              <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">#</th>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">العميل</th>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">الاختبار</th>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">النتيجة</th>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">الحالة</th>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">التاريخ</th>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">إجراءات</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                      {attempts.length > 0 ? attempts.map((attempt, index) => (<Fragment key={index}>
                      <tr className={`hover:bg-gray-50 transition ${attempt.status === "completed" ? "bg-yellow-50" : ""}`}>
                          <td className="px-4 py-3 text-sm text-gray-500">{attempt.id}</td>
                          <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-brand-DEFAULT/10 flex items-center justify-center">
                                      {attempt.has_user ? (<>
                                          <i className="fas fa-user text-brand-DEFAULT"></i>
                                      </>) : (<>
                                          <i className="fas fa-user-clock text-gray-400"></i>
                                      </>)}
                                  </div>
                                  <div>
                                      <div className="font-medium text-gray-900">{attempt.client_name}</div>
                                      <div className="text-sm text-gray-500">{attempt.client_email ?? "بدون بريد"}</div>
                                  </div>
                              </div>
                          </td>
                          <td className="px-4 py-3">
                              <span className="text-sm text-gray-700">{attempt.assessment_name}</span>
                          </td>
                          <td className="px-4 py-3">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-brand-gold/20 text-brand-dark">
                                  {attempt.type_code}
                              </span>
                          </td>
                          <td className="px-4 py-3">
                              {attempt.status === "completed" ? (<>
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700">
                                      <i className="fas fa-circle text-[6px] mr-1"></i> جديد
                                  </span>
                              </>) : attempt.status === "viewed" ? (<>
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                                      <i className="fas fa-eye text-[10px] mr-1"></i> تم الاطلاع
                                  </span>
                              </>) : (<>
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                                      <i className="fas fa-check text-[10px] mr-1"></i> تمت المراجعة
                                  </span>
                              </>)}
                          </td>
                          <td className="px-4 py-3">
                              <div className="text-sm text-gray-700">{attempt.created_at?.format("Y/m/d")}</div>
                              <div className="text-xs text-gray-500">{attempt.created_at?.format("h:i A")}</div>
                          </td>
                          <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                  <a href={route("admin.attempts.show", { id: attempt.id })} className="p-2 text-brand-DEFAULT hover:bg-brand-DEFAULT/10 rounded-lg transition" title="عرض التفاصيل">
                                      <i className="fas fa-eye"></i>
                                  </a>
                                  {attempt.client_phone ? (<>
                                  <a href={`https://wa.me/${digits(attempt.client_phone)}`} target="_blank" className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="واتساب">
                                      <i className="fab fa-whatsapp"></i>
                                  </a>
                                  </>) : null}
                                  <form action={deleteAction.bind(null, attempt.id)} {...{ "x-data": "", "x-on:submit": "if (!confirm('هل أنت متأكد من الحذف؟')) $event.preventDefault()" }}>
                                      
                                      
                                      <button type="submit" className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="حذف">
                                          <i className="fas fa-trash"></i>
                                      </button>
                                  </form>
                              </div>
                          </td>
                      </tr>
                      </Fragment>)) : (<>
                      <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                              <i className="fas fa-inbox text-4xl mb-2 text-gray-300"></i>
                              <p>لا توجد نتائج</p>
                          </td>
                      </tr>
                      </>)}
                  </tbody>
              </table>
          </div>
          
          
          {page.lastPage > 1 ? (<>
          <div className="px-4 py-3 border-t border-gray-100">
              <Pagination page={page.page} lastPage={page.lastPage} path={route("admin.attempts.index") + (queryString ? `?${queryString}` : "")} />
          </div>
          </>) : null}
      </div>
  </div>
  </>
  
  );
}
