// Generated from resources/views/consultant/dashboard.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { PanelConsultant, PanelDashboard } from "@/db/consultantPanel";
import type { View } from "@/views/context";
import { clock, firstChar } from "@/views/helpers";

export function ConsultantDashboard({ view, consultant, data }: { view: View; consultant: PanelConsultant; data: PanelDashboard }) {
  const { route, numberFormat, old, errors } = view;
  // @section(title) = لوحة تحكم المستشار
  const { todayBookings, upcomingBookings, monthlyEarnings, totalSessions, pendingRequestsCount } = data;
  const pendingCount = pendingRequestsCount;

  return (
  <>
  <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-l from-primary-600 to-primary-800 rounded-2xl p-8 mb-8 text-white">
              <div className="flex items-center justify-between">
                  <div>
                      <h1 className="text-3xl font-bold mb-2">مرحباً {consultant.user?.name ?? "المستشار"}! 👋</h1>
                      <p className="text-primary-100">{consultant.specialization}</p>
                  </div>
                  <div className="text-left">
                      <div className="flex items-center text-sm">
                          <span className="ml-2">⭐</span>
                          <span>{numberFormat(consultant.rating, 1)}</span>
                          <span className="text-primary-200 mr-1">({consultant.reviews_count} تقييم)</span>
                      </div>
                  </div>
              </div>
          </div>
  
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {/* Today's Sessions */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center ml-4">
                          <span className="text-2xl">📅</span>
                      </div>
                      <div>
                          <p className="text-gray-500 text-sm">جلسات اليوم</p>
                          <p className="text-2xl font-bold text-gray-900">{todayBookings.length}</p>
                      </div>
                  </div>
              </div>
  
              {/* Monthly Earnings */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center ml-4">
                          <span className="text-2xl">💰</span>
                      </div>
                      <div>
                          <p className="text-gray-500 text-sm">أرباح الشهر</p>
                          <p className="text-2xl font-bold text-green-600">{numberFormat(monthlyEarnings, 0)} ر.س</p>
                      </div>
                  </div>
              </div>
  
              {/* Total Sessions */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center ml-4">
                          <span className="text-2xl">✅</span>
                      </div>
                      <div>
                          <p className="text-gray-500 text-sm">إجمالي الجلسات</p>
                          <p className="text-2xl font-bold text-gray-900">{totalSessions}</p>
                      </div>
                  </div>
              </div>
  
              {/* Pending Requests */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  
                  <div className="flex items-center">
                      <div className={`w-12 h-12 ${pendingRequestsCount > 0 ? "bg-orange-100" : "bg-gray-100"} rounded-lg flex items-center justify-center ml-4`}>
                          <span className="text-2xl">📨</span>
                      </div>
                      <div>
                          <p className="text-gray-500 text-sm">طلبات معلقة</p>
                          <p className={`text-2xl font-bold ${pendingRequestsCount > 0 ? "text-orange-600" : "text-gray-900"}`}>{pendingRequestsCount}</p>
                      </div>
                  </div>
              </div>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Today's Sessions */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                  <div className="p-6 border-b border-gray-100">
                      <h2 className="text-lg font-bold text-gray-900">📅 جلسات اليوم</h2>
                  </div>
                  <div className="p-6">
                      {todayBookings.length === 0 ? (<>
                          <div className="text-center py-8">
                              <span className="text-4xl mb-4 block">🎉</span>
                              <p className="text-gray-500">لا توجد جلسات مجدولة لليوم</p>
                          </div>
                      </>) : (<>
                          <div className="space-y-4">
                              {todayBookings.map((booking, index) => (<Fragment key={index}>
                                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                      <div className="flex items-center">
                                          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center ml-3">
                                              <span className="text-primary-600 font-bold">{firstChar(booking.user?.name)}</span>
                                          </div>
                                          <div>
                                              <p className="font-semibold text-gray-900">{booking.user?.name}</p>
                                              <p className="text-sm text-gray-500">{clock(booking.start_time)} - {clock(booking.end_time)}</p>
                                          </div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                          {booking.otherPartyInSession(true) ? (<>
                                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs animate-pulse">
                                              ● العميل في الجلسة الآن
                                          </span>
                                          </>) : null}
                                          <a href={route("video-call.join", { booking: booking.id })} className="bg-brand-gold text-brand-dark px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-brand-goldDeep transition">
                                              <i className="fas fa-video ml-1"></i> انضم
                                          </a>
                                          <a href={route("consultant.client-details", { booking: booking.id })} className="text-primary-600 hover:text-primary-700 text-sm">
                                              ←
                                          </a>
                                      </div>
                                  </div>
                              </Fragment>))}
                          </div>
                      </>)}
                  </div>
              </div>
  
              {/* Upcoming Sessions */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                  <div className="p-6 border-b border-gray-100">
                      <h2 className="text-lg font-bold text-gray-900">📆 الجلسات القادمة</h2>
                  </div>
                  <div className="p-6">
                      {upcomingBookings.length === 0 ? (<>
                          <div className="text-center py-8">
                              <span className="text-4xl mb-4 block">📭</span>
                              <p className="text-gray-500">لا توجد جلسات قادمة</p>
                          </div>
                      </>) : (<>
                          <div className="space-y-4">
                              {upcomingBookings.map((booking, index) => (<Fragment key={index}>
                                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                      <div className="flex items-center">
                                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center ml-3">
                                              <span className="text-blue-600 font-bold">{firstChar(booking.user?.name)}</span>
                                          </div>
                                          <div>
                                              <p className="font-semibold text-gray-900">{booking.user?.name}</p>
                                              <p className="text-sm text-gray-500">{booking.booking_date.format("d/m/Y")} - {clock(booking.start_time)}</p>
                                          </div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                          {booking.status === "confirmed" ? (<>
                                          <a href={route("video-call.join", { booking: booking.id })} className="bg-green-500 text-white px-2 py-1 rounded text-xs font-medium hover:bg-green-600 transition">
                                              <i className="fas fa-video"></i>
                                          </a>
                                          </>) : null}
                                          <a href={route("consultant.client-details", { booking: booking.id })} className="text-primary-600 hover:text-primary-700 text-sm">
                                              ←
                                          </a>
                                      </div>
                                  </div>
                              </Fragment>))}
                          </div>
                      </>)}
                  </div>
              </div>
          </div>
  
          {/* Quick Actions */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-5 gap-4">
              
              <a href={route("consultant.pending-requests")} className={`relative flex items-center justify-center p-4 bg-white rounded-xl shadow-sm border-2 ${pendingCount > 0 ? "border-amber-400 bg-amber-50" : "border-gray-100"} hover:border-primary-300 transition`}>
                  {pendingCount > 0 ? (<>
                      <span className="absolute -top-2 -left-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{pendingCount}</span>
                  </>) : null}
                  <span className="text-2xl ml-3">📨</span>
                  <span className="font-semibold text-gray-700 text-sm md:text-base">طلبات الحجز</span>
              </a>
              <a href={route("consultant.schedule")} className="flex items-center justify-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-primary-300 transition">
                  <span className="text-2xl ml-3">⏰</span>
                  <span className="font-semibold text-gray-700 text-sm md:text-base">إدارة المواعيد</span>
              </a>
              <a href={route("consultant.earnings")} className="flex items-center justify-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-primary-300 transition">
                  <span className="text-2xl ml-3">💵</span>
                  <span className="font-semibold text-gray-700 text-sm md:text-base">تقرير الأرباح</span>
              </a>
              <a href={route("consultant.sessions")} className="flex items-center justify-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-primary-300 transition">
                  <span className="text-2xl ml-3">📋</span>
                  <span className="font-semibold text-gray-700 text-sm md:text-base">جميع الجلسات</span>
              </a>
              <a href={route("consultant.profile")} className="flex items-center justify-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-primary-300 transition">
                  <span className="text-2xl ml-3">👤</span>
                  <span className="font-semibold text-gray-700 text-sm md:text-base">الملف الشخصي</span>
              </a>
          </div>
      </div>
  </div>
  </>
  
  );
}
