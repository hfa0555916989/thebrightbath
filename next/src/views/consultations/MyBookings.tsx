// Generated from resources/views/consultations/my-bookings.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { BookingView, ConsultantView, Page } from "@/db/consultations";
import type { SlotDay } from "@/lib/booking/slots";

import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function MyBookings({ view, upcomingBookings, pastBookings }: { view: View; upcomingBookings: BookingView[]; pastBookings: BookingView[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = حجوزاتي
  

  return (
  <>
  <section className="py-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
              
              <h1 className="text-3xl font-bold text-brand-dark mb-8">حجوزاتي</h1>
  
              
              <div className="mb-12">
                  <h2 className="text-xl font-bold text-brand-dark mb-4 flex items-center gap-2">
                      <i className="fas fa-calendar-check text-brand-gold"></i>
                      الحجوزات القادمة
                  </h2>
  
                  {upcomingBookings.length === 0 ? (<>
                  <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-calendar text-2xl text-gray-400"></i>
                      </div>
                      <p className="text-gray-500 mb-4">لا توجد حجوزات قادمة</p>
                      <a href={route("consultations.index")} className="text-brand-gold hover:underline">
                          احجز جلسة الآن
                      </a>
                  </div>
                  </>) : (<>
                  <div className="space-y-4">
                      {upcomingBookings.map((booking, index) => (<Fragment key={index}>
                      <div className="bg-white rounded-xl shadow-sm p-6">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex items-center gap-4">
                                  {booking?.consultant?.photo ? (<>
                                      <img src={booking?.consultant?.photo_url} className="w-16 h-16 rounded-full object-cover" />
                                  </>) : (<>
                                      <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center">
                                          <i className="fas fa-user text-2xl text-brand-gold"></i>
                                      </div>
                                  </>)}
                                  <div>
                                      <h3 className="font-bold text-brand-dark">{booking?.consultant?.user?.name}</h3>
                                      <p className="text-sm text-gray-500">{booking?.consultant?.specialization_ar}</p>
                                      <div className="flex items-center gap-4 mt-2 text-sm">
                                          <span className="text-brand-gold">
                                              <i className="fas fa-calendar ml-1"></i>
                                              {booking?.booking_date?.format("Y-m-d")}
                                          </span>
                                          <span className="text-gray-600">
                                              <i className="fas fa-clock ml-1"></i>
                                              {/* TODO(blade): date("h:i A",strtotime(booking?.start_time)) */ ""}
                                          </span>
                                      </div>
                                  </div>
                              </div>
                              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium 
                                      ${booking?.status === "confirmed" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                                      {booking?.status_label}
                                  </span>
                                  <div className="flex gap-2">
                                      {booking?.status === "confirmed" ? (<>
                                      <a href={route("video-call.join", { booking: booking.id })} className="px-4 py-2 bg-brand-gold text-brand-dark rounded-lg text-sm font-medium hover:bg-brand-goldDeep transition">
                                          <i className="fas fa-video ml-1"></i>
                                          انضم للجلسة
                                      </a>
                                      </>) : null}
                                      {booking.canBeCancelled() ? (<>
                                      <form action={route("consultations.cancel", { booking: booking.id })} method="POST" {...{"x-data": "", "x-on:submit": "if(!confirm('هل أنت متأكد من إلغاء هذا الحجز؟')) $event.preventDefault()"}}>
                                          
                                          
                                          <button type="submit" className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition">
                                              إلغاء
                                          </button>
                                      </form>
                                      </>) : null}
                                  </div>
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
                      الحجوزات السابقة
                  </h2>
  
                  {pastBookings.length === 0 ? (<>
                  <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                      <p className="text-gray-500">لا توجد حجوزات سابقة</p>
                  </div>
                  </>) : (<>
                  <div className="space-y-3">
                      {pastBookings.map((booking, index) => (<Fragment key={index}>
                      <div className="bg-white rounded-xl shadow-sm p-4 opacity-75">
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  {booking?.consultant?.photo ? (<>
                                      <img src={booking?.consultant?.photo_url} className="w-12 h-12 rounded-full object-cover grayscale" />
                                  </>) : (<>
                                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                                          <i className="fas fa-user text-gray-400"></i>
                                      </div>
                                  </>)}
                                  <div>
                                      <h3 className="font-medium text-gray-700">{booking?.consultant?.user?.name}</h3>
                                      <p className="text-sm text-gray-400">{booking?.booking_date?.format("Y-m-d")} - {/* TODO(blade): date("h:i A",strtotime(booking?.start_time)) */ ""}</p>
                                  </div>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium 
                                  ${booking?.status === "completed" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                                  {booking?.status_label}
                              </span>
                          </div>
                      </div>
                      </Fragment>))}
                  </div>
                  </>)}
              </div>
  
          </div>
      </div>
  </section>
  </>
  
  );
}
