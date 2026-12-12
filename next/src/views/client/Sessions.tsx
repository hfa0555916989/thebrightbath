// Generated from resources/views/client/sessions.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { BookingView, Page } from "@/db/consultations";
import { Pagination } from "@/views/Pagination";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime, twelveHourOf } from "@/views/helpers";

export function ClientSessions({ view, upcomingBookings, pastBookings }: { view: View; upcomingBookings: BookingView[]; pastBookings: Page<BookingView> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = جلساتي
  

  return (
  <>
  <section className="pt-28 pb-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
              <div className="flex justify-between items-center mb-8">
                  <h1 className="text-3xl font-bold text-brand-dark">جلساتي الاستشارية</h1>
                  <a href={route("client.dashboard")} className="text-brand-gold hover:underline">
                      <i className="fas fa-arrow-right ml-1"></i> العودة
                  </a>
              </div>
  
              
              <div className="mb-12">
                  <h2 className="text-xl font-bold text-brand-dark mb-4 flex items-center gap-2">
                      <i className="fas fa-calendar-check text-brand-gold"></i>
                      الجلسات القادمة
                  </h2>
  
                  {upcomingBookings.length === 0 ? (<>
                  <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                      <p className="text-gray-500 mb-4">لا توجد جلسات قادمة</p>
                      <a href={route("consultations.index")} className="text-brand-gold hover:underline">احجز جلسة الآن</a>
                  </div>
                  </>) : (<>
                  <div className="space-y-4">
                      {upcomingBookings.map((booking, index) => (<Fragment key={index}>
                      <div className="bg-white rounded-xl shadow-sm p-6">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex items-center gap-4">
                                  {booking.consultant?.photo ? (<>
                                      <img src={booking.consultant?.photo_url} className="w-16 h-16 rounded-full object-cover" />
                                  </>) : (<>
                                      <div className="w-16 h-16 rounded-full bg-brand-gold/20 flex items-center justify-center">
                                          <i className="fas fa-user text-2xl text-brand-gold"></i>
                                      </div>
                                  </>)}
                                  <div>
                                      <h3 className="font-bold text-brand-dark text-lg">{booking.consultant?.user?.name}</h3>
                                      <p className="text-gray-500">{booking.consultant?.specialization_ar}</p>
                                      <div className="flex items-center gap-4 mt-2 text-sm">
                                          <span className="text-brand-gold">
                                              <i className="fas fa-calendar ml-1"></i>
                                              {booking.booking_date?.format("Y-m-d")}
                                          </span>
                                          <span className="text-gray-600">
                                              <i className="fas fa-clock ml-1"></i>
                                              {twelveHourOf(booking.start_time)}
                                          </span>
                                          <span className="text-gray-600">
                                              <i className="fas fa-hourglass ml-1"></i>
                                              {booking.duration_minutes} دقيقة
                                          </span>
                                      </div>
                                  </div>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-3">
                                  {booking.status === "confirmed" || booking.status === "paid" ? (<>
                                  <a href={route("video-call.join", { booking: booking.id })} className="bg-brand-gold text-brand-dark px-6 py-3 rounded-xl font-bold text-center hover:bg-brand-goldDeep transition">
                                      <i className="fas fa-video ml-1"></i> انضم للجلسة
                                  </a>
                                  </>) : booking.status === "approved" ? (<>
                                  <a href={route("consultations.payment", { booking: booking.id })} className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold text-center hover:bg-green-700 transition animate-pulse">
                                      <i className="fas fa-credit-card ml-1"></i> ادفع الآن
                                  </a>
                                  </>) : booking.status === "pending_approval" ? (<>
                                  <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg text-sm">
                                      <i className="fas fa-clock ml-1"></i> بانتظار موافقة المستشار
                                  </span>
                                  </>) : null}
                                  {booking.canBeCancelled() ? (<>
                                  <form action={route("consultations.cancel", { booking: booking.id })} method="POST" {...{"x-data": "", "x-on:submit": "if(!confirm('هل أنت متأكد؟')) $event.preventDefault()"}}>
                                      
                                      
                                      <button type="submit" className="w-full bg-red-100 text-red-700 px-6 py-3 rounded-xl font-medium hover:bg-red-200 transition">
                                          إلغاء
                                      </button>
                                  </form>
                                  </>) : null}
                              </div>
                          </div>
                      </div>
                      </Fragment>))}
                  </div>
                  </>)}
              </div>
  
              
              <div>
                  <h2 className="text-xl font-bold text-brand-dark mb-4 flex items-center gap-2">
                      <i className="fas fa-history text-gray-400"></i>
                      الجلسات السابقة
                  </h2>
  
                  {pastBookings.items.length === 0 ? (<>
                  <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                      <p className="text-gray-500">لا توجد جلسات سابقة</p>
                  </div>
                  </>) : (<>
                  <div className="space-y-3">
                      {pastBookings.items.map((booking, index) => (<Fragment key={index}>
                      <div className="bg-white rounded-xl shadow-sm p-4 opacity-80">
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  {booking.consultant?.photo ? (<>
                                      <img src={booking.consultant?.photo_url} className="w-12 h-12 rounded-full object-cover grayscale" />
                                  </>) : (<>
                                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                                          <i className="fas fa-user text-gray-400"></i>
                                      </div>
                                  </>)}
                                  <div>
                                      <h3 className="font-medium text-gray-700">{booking.consultant?.user?.name}</h3>
                                      <p className="text-sm text-gray-400">{booking.booking_date?.format("Y-m-d")}</p>
                                  </div>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium 
                                  ${booking.status === "completed" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                                  {booking.status_label}
                              </span>
                          </div>
                      </div>
                      </Fragment>))}
                  </div>
  
                  <div className="mt-6">
                      <Pagination page={pastBookings.page} lastPage={pastBookings.lastPage} path={route("client.sessions")} />
                  </div>
                  </>)}
              </div>
          </div>
      </div>
  </section>
  </>
  
  );
}
