// Generated from resources/views/consultant/client-details.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { AttemptView } from "@/db/client";
import type { ClientBooking } from "@/db/consultantPanel";
import type { View } from "@/views/context";
import { clock, firstChar } from "@/views/helpers";

const TITLES: Record<string, string> = {
  holland: "🎯 اختبار هولاند (RIASEC)",
  mbti: "🧠 اختبار MBTI",
  mi: "💡 اختبار الذكاءات المتعددة",
};

export function ConsultantClientDetails({ view, booking, assessmentResults }: { view: View; booking: ClientBooking; assessmentResults: AttemptView[] }) {
  const { route } = view;
  // @section(title) = تفاصيل العميل
  

  return (
  <>
  <div className="py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
              <a href={route("consultant.sessions")} className="text-primary-600 hover:text-primary-700 text-sm mb-4 inline-block">
                  ← العودة للجلسات
              </a>
              <h1 className="text-2xl font-bold text-gray-900">👤 تفاصيل العميل</h1>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Client Info */}
              <div className="lg:col-span-1">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="p-6 bg-gradient-to-l from-primary-600 to-primary-800 text-white text-center">
                          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                              <span className="text-3xl font-bold">{firstChar(booking.user?.name)}</span>
                          </div>
                          <h2 className="text-xl font-bold">{booking.user?.name}</h2>
                          <p className="text-primary-100 text-sm">{booking.user?.email}</p>
                      </div>
                      <div className="p-6">
                          <div className="space-y-4">
                              <div className="flex justify-between">
                                  <span className="text-gray-500">📅 تاريخ الجلسة</span>
                                  <span className="font-semibold">{booking.booking_date.format("Y/m/d")}</span>
                              </div>
                              <div className="flex justify-between">
                                  <span className="text-gray-500">⏰ الوقت</span>
                                  <span className="font-semibold">{clock(booking.start_time)}</span>
                              </div>
                              <div className="flex justify-between">
                                  <span className="text-gray-500">📞 الحالة</span>
                                  {booking.status === "confirmed" ? (
                                  <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-700">مؤكد</span>
                                  ) : booking.status === "completed" ? (
                                  <span className="px-3 py-1 text-sm rounded-full bg-blue-100 text-blue-700">مكتمل</span>
                                  ) : (
                                  <span className="px-3 py-1 text-sm rounded-full bg-gray-100 text-gray-700">{booking.status_label}</span>
                                  )}
                              </div>
                          </div>
  
                          {booking.client_notes ? (<>
                              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                                  <h3 className="font-semibold text-gray-700 mb-2">📝 ملاحظات العميل</h3>
                                  <p className="text-gray-600 text-sm">{booking.client_notes}</p>
                              </div>
                          </>) : null}
                      </div>
                  </div>
              </div>
  
              {/* Assessment Results */}
              <div className="lg:col-span-2">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="p-6 border-b border-gray-100">
                          <h2 className="text-lg font-bold text-gray-900">📊 نتائج اختبارات العميل</h2>
                          <p className="text-gray-500 text-sm mt-1">اطلع على نتائج الاختبارات للتحضير للجلسة</p>
                      </div>
                      <div className="p-6">
                          {assessmentResults.length === 0 ? (<>
                              <div className="text-center py-12">
                                  <span className="text-4xl block mb-4">📋</span>
                                  <p className="text-gray-500">لم يُكمل العميل أي اختبارات بعد</p>
                              </div>
                          </>) : (<>
                              <div className="space-y-4">
                                  {assessmentResults.map((result, index) => { const scores = result.scores_json ?? {}; const code = result.type_code; return (<Fragment key={index}>
                                      <div className="p-4 bg-gray-50 rounded-xl">
                                          <div className="flex items-center justify-between mb-3">
                                              <h3 className="font-semibold text-gray-900">
                                                  {TITLES[result.assessment_slug ?? ""] ?? `📝 ${result.assessment_slug ?? ""}`}
                                              </h3>
                                              <span className="text-sm text-gray-500">{result.created_at.format("Y/m/d")}</span>
                                          </div>
                                          
                                          
                                          
                                          {result.assessment_slug === "holland" && result.scores_json ? (<>
                                              <div className="grid grid-cols-6 gap-2 mb-3">
                                                  {Object.entries(scores).map(([type, score]) => (<Fragment key={type}>
                                                      <div className="text-center">
                                                          <div className="text-lg font-bold text-primary-600">{score}</div>
                                                          <div className="text-xs text-gray-500">{type}</div>
                                                      </div>
                                                  </Fragment>))}
                                              </div>
                                              {code ? (<>
                                                  <p className="text-sm">
                                                      <span className="font-semibold">النوع الرئيسي:</span> 
                                                      <span className="text-primary-600">{code}</span>
                                                  </p>
                                              </>) : null}
                                          </>) : result.assessment_slug === "mbti" && code ? (<>
                                              <p className="text-lg font-bold text-primary-600">{code}</p>
                                          </>) : result.assessment_slug === "mi" && result.scores_json ? (<>
                                              <div className="space-y-2">
                                                  {Object.entries(scores).slice(0, 3).map(([intelligence, score]) => (<Fragment key={intelligence}>
                                                      <div className="flex items-center">
                                                          <div className="flex-1">
                                                              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                                                  <div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min(Number(score) * 20, 100)}%` }}></div>
                                                              </div>
                                                          </div>
                                                          <div className="w-24 text-left text-sm text-gray-600 mr-3">{intelligence}</div>
                                                      </div>
                                                  </Fragment>))}
                                              </div>
                                          </>) : null}
                                      </div>
                                  </Fragment>); })}
                              </div>
                          </>)}
                      </div>
                  </div>
              </div>
          </div>
      </div>
  </div>
  </>
  
  );
}
