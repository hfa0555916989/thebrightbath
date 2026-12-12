// Generated from resources/views/consultant/pending-requests.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { ClientBooking } from "@/db/consultantPanel";
import type { View } from "@/views/context";
import { clock, firstChar, twelveHourOf } from "@/views/helpers";

export function ConsultantPendingRequests({ view, pendingBookings, paymentsRequired }: { view: View; pendingBookings: ClientBooking[]; paymentsRequired: boolean }) {
  const { route, numberFormat, old, errors, flash } = view;
  // @section(title) = طلبات الحجز المعلقة
  

  const rejectUrl = route("consultant.booking.reject", { booking: "__ID__" });

  return (
  <div {...{ "x-data": "{ rejectId: null }" }}>
  <div className="py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                  <h1 className="text-2xl font-bold text-gray-900">📋 طلبات الحجز المعلقة</h1>
                  <p className="text-gray-500 mt-1">{paymentsRequired ? "طلبات تحتاج موافقتك قبل إتمام الدفع" : "طلبات تحتاج موافقتك، وتتأكد مباشرة بعد الموافقة"}</p>
              </div>
              <a href={route("consultant.dashboard")} className="text-primary-600 hover:text-primary-700 font-medium">
                  <i className="fas fa-arrow-right ml-2"></i>
                  العودة للوحة التحكم
              </a>
          </div>
  
          {flash.success ? (<>
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-6">
                  <div className="flex items-center gap-2">
                      <i className="fas fa-check-circle"></i>
                      {flash.success}
                  </div>
              </div>
          </>) : null}
  
          {flash.error ? (<>
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6">
                  <div className="flex items-center gap-2">
                      <i className="fas fa-exclamation-circle"></i>
                      {flash.error}
                  </div>
              </div>
          </>) : null}
  
          {pendingBookings.length === 0 ? (<>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-inbox text-gray-400 text-3xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">لا توجد طلبات معلقة</h3>
                  <p className="text-gray-500">ستظهر هنا طلبات الحجز الجديدة التي تحتاج موافقتك</p>
              </div>
          </>) : (<>
              <div className="space-y-4">
                  {pendingBookings.map((booking, index) => (<Fragment key={index}>
                      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                          <div className="p-6">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                  
                                  <div className="flex items-center gap-4">
                                      <div className="w-14 h-14 bg-gradient-to-br from-brand-gold to-amber-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                                          {firstChar(booking.user?.name)}
                                      </div>
                                      <div>
                                          <h3 className="font-bold text-gray-900 text-lg">{booking.user?.name}</h3>
                                          <p className="text-gray-500 text-sm">{booking.user?.email}</p>
                                          <p className="text-gray-500 text-sm">{booking.user.phone ?? "لا يوجد رقم"}</p>
                                      </div>
                                  </div>
                                  
                                  
                                  <div className="flex flex-wrap gap-4 lg:gap-8">
                                      <div className="text-center">
                                          <p className="text-gray-500 text-xs mb-1">التاريخ</p>
                                          <p className="font-semibold text-gray-800">{booking.booking_date.format("d/m/Y")}</p>
                                      </div>
                                      <div className="text-center">
                                          <p className="text-gray-500 text-xs mb-1">الوقت</p>
                                          <p className="font-semibold text-gray-800" dir="ltr">{twelveHourOf(booking.start_time)}</p>
                                      </div>
                                      <div className="text-center">
                                          <p className="text-gray-500 text-xs mb-1">المدة</p>
                                          <p className="font-semibold text-gray-800">{booking.duration_minutes} دقيقة</p>
                                      </div>
                                      <div className="text-center">
                                          <p className="text-gray-500 text-xs mb-1">المبلغ</p>
                                          <p className="font-bold text-brand-gold text-lg">{numberFormat(booking.price, 2)} ر.س</p>
                                      </div>
                                  </div>
                              </div>
                              
                              {booking.client_notes ? (<>
                                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                      <p className="text-gray-500 text-xs mb-1">ملاحظات العميل:</p>
                                      <p className="text-gray-700">{booking.client_notes}</p>
                                  </div>
                              </>) : null}
                              
                              
                              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                                  <form action={route("consultant.booking.approve", { booking: booking.id })} method="POST" className="flex-1">
                                      
                                      <button type="submit" className="w-full px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition flex items-center justify-center gap-2">
                                          <i className="fas fa-check"></i>
                                          قبول الحجز
                                      </button>
                                  </form>
                                  
                                  <button type="button" {...{ "x-on:click": `rejectId = ${booking.id}` }} className="flex-1 px-6 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition flex items-center justify-center gap-2">
                                      <i className="fas fa-times"></i>
                                      رفض الحجز
                                  </button>
                              </div>
                          </div>
                          
                          
                          <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-between text-sm">
                              <span className="text-gray-500">رقم الحجز: <span className="font-mono">{booking.booking_number}</span></span>
                              <span className="text-gray-500">تاريخ الطلب: {booking.created_ago}</span>
                          </div>
                      </div>
                  </Fragment>))}
              </div>
          </>)}
      </div>
  </div>
  
  
  <div id="rejectModal" className="fixed inset-0 z-50" style={{ display: "none" }} {...{ "x-show": "rejectId !== null" }}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" {...{ "x-on:click": "rejectId = null" }}></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-6 m-4">
              <h3 className="text-xl font-bold text-gray-900 mb-4">رفض طلب الحجز</h3>
              <form id="rejectForm" method="POST" {...{ ":action": `${JSON.stringify(rejectUrl)}.replace('__ID__', rejectId)` }}>
                  
                  <div className="mb-4">
                      <label className="block text-gray-700 font-medium mb-2">سبب الرفض (اختياري)</label>
                      <textarea name="reason" rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500" placeholder="مثال: الموعد غير متاح، لدي التزام آخر..."></textarea>
                  </div>
                  <div className="flex gap-3">
                      <button type="button" {...{ "x-on:click": "rejectId = null" }} className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition">
                          إلغاء
                      </button>
                      <button type="submit" className="flex-1 px-6 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition">
                          تأكيد الرفض
                      </button>
                  </div>
              </form>
          </div>
      </div>
  </div>
  
  </div>
  
  );
}
