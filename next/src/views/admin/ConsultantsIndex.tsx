// Generated from resources/views/admin/consultants/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AdminConsultant } from "@/db/adminConsultants";
import type { Page } from "@/db/consultations";
import { Pagination } from "@/views/Pagination";

export function AdminConsultantsIndex({ view, consultants: page }: { view: View; consultants: Page<AdminConsultant> }) {
  const { route, numberFormat } = view;
  // the old template counted over the page's own items (a paginator), not the whole table
  const consultants = page.items;

  return (
  <>
  <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <p className="text-gray-600">إدارة المستشارين وجدولة مواعيدهم</p>
          <a href={route("admin.consultants.create")} className="bg-brand-gold text-brand-dark px-6 py-3 rounded-xl font-medium hover:bg-brand-goldDeep transition flex items-center gap-2">
              <i className="fas fa-plus"></i>
              إضافة مستشار جديد
          </a>
      </div>
  
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-brand-gold/10 rounded-xl flex items-center justify-center">
                      <i className="fas fa-user-tie text-xl text-brand-gold"></i>
                  </div>
                  <div>
                      <p className="text-2xl font-bold text-brand-dark">{page.total}</p>
                      <p className="text-sm text-gray-500">إجمالي</p>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-check text-xl text-green-600"></i>
                  </div>
                  <div>
                      <p className="text-2xl font-bold text-brand-dark">{consultants.filter((c) => c.is_active).length}</p>
                      <p className="text-sm text-gray-500">نشط</p>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-star text-xl text-purple-600"></i>
                  </div>
                  <div>
                      <p className="text-2xl font-bold text-brand-dark">{consultants.filter((c) => c.is_featured).length}</p>
                      <p className="text-sm text-gray-500">مميز</p>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar text-xl text-blue-600"></i>
                  </div>
                  <div>
                      <p className="text-2xl font-bold text-brand-dark">{consultants.reduce((sum, c) => sum + c.total_sessions, 0)}</p>
                      <p className="text-sm text-gray-500">جلسة</p>
                  </div>
              </div>
          </div>
      </div>
  
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
              <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">المستشار</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">التخصص</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">السعر</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">التقييم</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الإجراءات</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                      {consultants.length > 0 ? consultants.map((consultant, index) => (<Fragment key={index}>
                      <tr className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                  {consultant?.photo ? (<>
                                      <img src={consultant?.photo_url} alt={consultant?.user?.name} className="w-12 h-12 rounded-full object-cover" />
                                  </>) : (<>
                                      <div className="w-12 h-12 rounded-full bg-brand-gold/20 flex items-center justify-center">
                                          <i className="fas fa-user text-brand-gold"></i>
                                      </div>
                                  </>)}
                                  <div>
                                      <p className="font-semibold text-brand-dark">{consultant?.user?.name}</p>
                                      <p className="text-sm text-gray-500">{consultant?.user?.email}</p>
                                  </div>
                              </div>
                          </td>
                          <td className="px-6 py-4">{consultant?.specialization_ar}</td>
                          <td className="px-6 py-4">
                              <p className="font-semibold">{numberFormat(consultant?.price_per_30_min)} ر.س</p>
                              <p className="text-sm text-gray-500">30 دقيقة</p>
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-1">
                                  <i className="fas fa-star text-yellow-400"></i>
                                  <span className="font-semibold">{consultant?.rating}</span>
                              </div>
                          </td>
                          <td className="px-6 py-4">
                              {consultant?.is_active ? (<>
                                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">نشط</span>
                              </>) : (<>
                                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">معطل</span>
                              </>)}
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                  <a href={route("admin.consultants.schedule", { consultant: consultant.id })} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="المواعيد">
                                      <i className="fas fa-calendar-alt"></i>
                                  </a>
                                  <a href={route("admin.consultants.edit", { consultant: consultant.id })} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg" title="تعديل">
                                      <i className="fas fa-edit"></i>
                                  </a>
                                  <form action={route("admin.consultants.destroy", { consultant: consultant.id })} method="POST" className="inline" {...{ "x-data": "", "x-on:submit": "if (!confirm('هل أنت متأكد؟')) $event.preventDefault()" }}>
                                      <input type="hidden" name="_method" value="DELETE" />
                                      <button type="submit" className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="حذف">
                                          <i className="fas fa-trash"></i>
                                      </button>
                                  </form>
                              </div>
                          </td>
                      </tr>
                      </Fragment>)) : (<>
                      <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                              <i className="fas fa-user-tie text-4xl mb-4"></i>
                              <p>لا يوجد مستشارين حالياً</p>
                          </td>
                      </tr>
                      </>)}
                  </tbody>
              </table>
          </div>
          {page.lastPage > 1 ? (<>
          <div className="px-6 py-4 border-t"><Pagination page={page.page} lastPage={page.lastPage} path={route("admin.consultants.index")} /></div>
          </>) : null}
      </div>
  </div>
  </>
  
  );
}
