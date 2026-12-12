// Generated from resources/views/client/dashboard.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { Dashboard } from "@/db/client";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime, twelveHourOf } from "@/views/helpers";

export function ClientDashboard({ view, dashboard }: { view: View; dashboard: Dashboard }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const { assessments, upcomingBookings, recentPayments, stats } = dashboard;
  

  return (
  <>
  <section className="pt-28 pb-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          
          <div className="bg-gradient-to-l from-brand-dark to-brand-DEFAULT rounded-2xl p-8 mb-8 text-white">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                      <h1 className="text-3xl font-bold mb-2">مرحباً، {user?.name}</h1>
                      <p className="text-gray-300">مرحباً بك في لوحة التحكم الخاصة بك</p>
                  </div>
                  <a href={route("logout")} {...{"x-data": "", "x-on:click.prevent": "document.getElementById('logout-form').submit()"}} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition flex items-center gap-2">
                      <i className="fas fa-sign-out-alt"></i>
                      تسجيل الخروج
                  </a>
                  <form id="logout-form" action={route("logout")} method="POST" className="hidden"></form>
              </div>
          </div>
  
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-brand-gold/10 rounded-xl flex items-center justify-center">
                          <i className="fas fa-clipboard-list text-xl text-brand-gold"></i>
                      </div>
                      <div>
                          <p className="text-2xl font-bold text-brand-dark">{stats.total_assessments}</p>
                          <p className="text-sm text-gray-500">اختبار مكتمل</p>
                      </div>
                  </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                          <i className="fas fa-video text-xl text-green-600"></i>
                      </div>
                      <div>
                          <p className="text-2xl font-bold text-brand-dark">{stats.total_sessions}</p>
                          <p className="text-sm text-gray-500">جلسة مكتملة</p>
                      </div>
                  </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                          <i className="fas fa-calendar-check text-xl text-blue-600"></i>
                      </div>
                      <div>
                          <p className="text-2xl font-bold text-brand-dark">{stats.upcoming_sessions}</p>
                          <p className="text-sm text-gray-500">جلسة قادمة</p>
                      </div>
                  </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                          <i className="fas fa-wallet text-xl text-purple-600"></i>
                      </div>
                      <div>
                          <p className="text-2xl font-bold text-brand-dark">{numberFormat(stats.total_spent)}</p>
                          <p className="text-sm text-gray-500">ر.س إجمالي</p>
                      </div>
                  </div>
              </div>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              <div className="lg:col-span-2 space-y-8">
                  
                  <div className="bg-white rounded-xl shadow-sm p-6">
                      <div className="flex justify-between items-center mb-6">
                          <h2 className="text-xl font-bold text-brand-dark flex items-center gap-2">
                              <i className="fas fa-calendar-alt text-brand-gold"></i>
                              الجلسات القادمة
                          </h2>
                          <a href={route("client.sessions")} className="text-brand-gold hover:underline text-sm">عرض الكل</a>
                      </div>
  
                      {upcomingBookings.length === 0 ? (<>
                      <div className="text-center py-8">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                              <i className="fas fa-calendar text-2xl text-gray-400"></i>
                          </div>
                          <p className="text-gray-500 mb-4">لا توجد جلسات قادمة</p>
                          <a href={route("consultations.index")} className="text-brand-gold hover:underline">احجز جلسة الآن</a>
                      </div>
                      </>) : (<>
                      <div className="space-y-4">
                          {upcomingBookings.map((booking, index) => (<Fragment key={index}>
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                              <div className="flex items-center gap-4">
                                  {booking.consultant?.photo ? (<>
                                      <img src={booking.consultant?.photo_url} className="w-12 h-12 rounded-full object-cover" />
                                  </>) : (<>
                                      <div className="w-12 h-12 rounded-full bg-brand-gold/20 flex items-center justify-center">
                                          <i className="fas fa-user text-brand-gold"></i>
                                      </div>
                                  </>)}
                                  <div>
                                      <p className="font-bold text-brand-dark">{booking.consultant?.user?.name}</p>
                                      <p className="text-sm text-gray-500">{booking.booking_date?.format("Y-m-d")} - {twelveHourOf(booking.start_time)}</p>
                                  </div>
                              </div>
                              {booking.status === "confirmed" || booking.status === "paid" ? (<>
                              <div className="flex items-center gap-2">
                                  {booking.otherPartyInSession(false) ? (<>
                                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-sm animate-pulse">
                                      <i className="fas fa-circle text-xs ml-1"></i> المستشار في الجلسة الآن
                                  </span>
                                  </>) : null}
                                  <a href={route("video-call.join", { booking: booking.id })} className="bg-brand-gold text-brand-dark px-4 py-2 rounded-lg text-sm font-medium">
                                      <i className="fas fa-video ml-1"></i> انضم
                                  </a>
                              </div>
                              </>) : booking.status === "approved" ? (<>
                              <a href={route("consultations.payment", { booking: booking.id })} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium animate-pulse">
                                  <i className="fas fa-credit-card ml-1"></i> ادفع الآن
                              </a>
                              </>) : booking.status === "pending_approval" ? (<>
                              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg text-sm">
                                  <i className="fas fa-clock ml-1"></i> بانتظار الموافقة
                              </span>
                              </>) : null}
                          </div>
                          </Fragment>))}
                      </div>
                      </>)}
                  </div>
  
                  
                  <div className="bg-white rounded-xl shadow-sm p-6">
                      <div className="flex justify-between items-center mb-6">
                          <h2 className="text-xl font-bold text-brand-dark flex items-center gap-2">
                              <i className="fas fa-chart-pie text-brand-gold"></i>
                              نتائج الاختبارات
                          </h2>
                          <a href={route("client.results")} className="text-brand-gold hover:underline text-sm">عرض الكل</a>
                      </div>
  
                      {assessments.length === 0 ? (<>
                      <div className="text-center py-8">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                              <i className="fas fa-clipboard-list text-2xl text-gray-400"></i>
                          </div>
                          <p className="text-gray-500 mb-4">لم تقم بأي اختبار بعد</p>
                          <a href={route("assessments.index")} className="text-brand-gold hover:underline">ابدأ أول اختبار</a>
                      </div>
                      </>) : (<>
                      <div className="space-y-3">
                          {assessments.map((assessment, index) => (<Fragment key={index}>
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                              <div>
                                  <p className="font-bold text-brand-dark">{assessment.assessment_name}</p>
                                  <p className="text-sm text-gray-500">{assessment.created_at?.format("Y-m-d")}</p>
                              </div>
                              <div className="text-left">
                                  <span className="px-4 py-2 bg-brand-gold/10 text-brand-gold font-bold rounded-lg">{assessment.type_code}</span>
                              </div>
                          </div>
                          </Fragment>))}
                      </div>
                      </>)}
                  </div>
              </div>
  
              
              <div className="space-y-6">
                  
                  <div className="bg-white rounded-xl shadow-sm p-6">
                      <h3 className="font-bold text-brand-dark mb-4">روابط سريعة</h3>
                      <div className="space-y-2">
                          <a href={route("assessments.index")} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                              <i className="fas fa-clipboard-list text-brand-gold w-5"></i>
                              <span>اختبارات الميول</span>
                          </a>
                          <a href={route("consultations.index")} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                              <i className="fas fa-user-tie text-brand-gold w-5"></i>
                              <span>حجز استشارة</span>
                          </a>
                          <a href={route("client.sessions")} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                              <i className="fas fa-calendar text-brand-gold w-5"></i>
                              <span>جلساتي</span>
                          </a>
                          <a href={route("client.invoices")} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                              <i className="fas fa-file-invoice text-brand-gold w-5"></i>
                              <span>فواتيري</span>
                          </a>
                          <a href={route("client.profile")} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                              <i className="fas fa-user-cog text-brand-gold w-5"></i>
                              <span>الملف الشخصي</span>
                          </a>
                      </div>
                  </div>
  
                  
                  <div className="bg-white rounded-xl shadow-sm p-6">
                      <div className="flex justify-between items-center mb-4">
                          <h3 className="font-bold text-brand-dark">آخر المدفوعات</h3>
                          <a href={route("client.invoices")} className="text-brand-gold text-sm">الكل</a>
                      </div>
                      {recentPayments.length === 0 ? (<>
                      <p className="text-gray-500 text-sm text-center py-4">لا توجد مدفوعات</p>
                      </>) : (<>
                      <div className="space-y-3">
                          {recentPayments.map((payment, index) => (<Fragment key={index}>
                          <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">{payment.created_at?.format("m/d")}</span>
                              <span className={`font-bold ${payment.status === "completed" ? "text-green-600" : "text-yellow-600"}`}>
                                  {numberFormat(payment.amount)} ر.س
                              </span>
                          </div>
                          </Fragment>))}
                      </div>
                      </>)}
                  </div>
  
                  
                  <div className="bg-gradient-to-bl from-brand-gold to-brand-orange rounded-xl p-6 text-brand-dark">
                      <h3 className="font-bold mb-2">هل تحتاج مساعدة؟</h3>
                      <p className="text-sm mb-4 opacity-80">تواصل معنا مباشرة عبر واتساب</p>
                      <a href="https://wa.me/966543494316" target="_blank" className="flex items-center justify-center gap-2 bg-white text-brand-dark py-3 rounded-xl font-bold hover:bg-gray-100 transition">
                          <i className="fab fa-whatsapp text-green-500"></i>
                          تواصل معنا
                      </a>
                  </div>
              </div>
          </div>
      </div>
  </section>
  </>
  
  );
}
