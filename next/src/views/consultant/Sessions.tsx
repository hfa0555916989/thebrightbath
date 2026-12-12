// Generated from resources/views/consultant/sessions.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { Page } from "@/db/consultations";
import type { ClientBooking } from "@/db/consultantPanel";
import { Pagination } from "@/views/Pagination";
import type { View } from "@/views/context";
import { clock, firstChar } from "@/views/helpers";

const BADGES: Record<string, [string, string]> = {
  confirmed: ["bg-green-100 text-green-700", "مؤكد"],
  pending: ["bg-yellow-100 text-yellow-700", "قيد الانتظار"],
  completed: ["bg-blue-100 text-blue-700", "مكتمل"],
  cancelled: ["bg-red-100 text-red-700", "ملغي"],
};

/** The old template only had badges for four statuses and left the cell empty for the rest; those now show their label. */
function StatusBadge({ status, label }: { status: string; label: string }) {
  const [tone, text] = BADGES[status] ?? ["bg-gray-100 text-gray-700", label];
  return <span className={`px-3 py-1 text-sm rounded-full ${tone}`}>{text}</span>;
}

export function ConsultantSessions({ view, sessions }: { view: View; sessions: Page<ClientBooking> }) {
  const { route, numberFormat, old, errors } = view;
  // @section(title) = جميع الجلسات
  

  return (
  <>
  <div className="py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">📋 جميع الجلسات</h1>
              <p className="text-gray-500 mt-1">قائمة بجميع جلساتك الاستشارية</p>
          </div>
  
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                  <table className="w-full">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">العميل</th>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">التاريخ</th>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">الوقت</th>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">الحالة</th>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">الإجراءات</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                          {sessions.items.length > 0 ? sessions.items.map((session, index) => (<Fragment key={index}>
                              <tr className="hover:bg-gray-50">
                                  <td className="py-4 px-6">
                                      <div className="flex items-center">
                                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center ml-3">
                                              <span className="text-primary-600 font-bold text-sm">{firstChar(session.user?.name)}</span>
                                          </div>
                                          <div>
                                              <p className="font-medium text-gray-900">{session.user?.name}</p>
                                              <p className="text-sm text-gray-500">{session.user?.email}</p>
                                          </div>
                                      </div>
                                  </td>
                                  <td className="py-4 px-6 text-gray-600">{session.booking_date.format("Y/m/d")}</td>
                                  <td className="py-4 px-6 text-gray-600">{clock(session.start_time)} - {clock(session.end_time)}</td>
                                  <td className="py-4 px-6">
                                      <StatusBadge status={session.status} label={session.status_label} />
                                  </td>
                                  <td className="py-4 px-6">
                                      <div className="flex items-center gap-2">
                                          {session.status === "confirmed" ? (<>
                                          <a href={route("video-call.join", { booking: session.id })} className="bg-brand-gold text-brand-dark px-3 py-1 rounded-lg text-sm font-medium hover:bg-brand-goldDeep transition">
                                              <i className="fas fa-video ml-1"></i>
                                              انضم
                                          </a>
                                          </>) : null}
                                          <a href={route("consultant.client-details", { booking: session.id })} className="text-primary-600 hover:text-primary-700 font-medium text-sm">
                                              التفاصيل
                                          </a>
                                      </div>
                                  </td>
                              </tr>
                          </Fragment>)) : (<>
                              <tr>
                                  <td colSpan={5} className="py-12 text-center text-gray-500">
                                      <span className="text-4xl block mb-4">📭</span>
                                      لا توجد جلسات حتى الآن
                                  </td>
                              </tr>
                          </>)}
                      </tbody>
                  </table>
              </div>
              
              {sessions.lastPage > 1 ? (<>
                  <div className="p-4 border-t border-gray-100">
                      <Pagination page={sessions.page} lastPage={sessions.lastPage} path={route("consultant.sessions")} />
                  </div>
              </>) : null}
          </div>
      </div>
  </div>
  </>
  
  );
}
