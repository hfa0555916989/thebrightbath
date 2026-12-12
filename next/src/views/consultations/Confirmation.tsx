// Generated from resources/views/consultations/confirmation.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { BookingView, ConsultantView, Page } from "@/db/consultations";
import type { SlotDay } from "@/lib/booking/slots";

import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function Confirmation({ view, booking }: { view: View; booking: BookingView }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = تم تأكيد الحجز
  // @push(analytics) — moved to the page metadata/layout
  

  return (
  <>
  <section className="py-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
              
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden text-center">
                  
                  <div className="bg-gradient-to-l from-green-500 to-green-600 py-12">
                      <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-check text-5xl text-green-500"></i>
                      </div>
                      <h1 className="text-3xl font-bold text-white mb-2">تم تأكيد حجزك!</h1>
                      <p className="text-green-100">رقم الحجز: {booking?.booking_number}</p>
                  </div>
  
                  <div className="p-8">
                      
                      <div className="bg-gray-50 rounded-xl p-6 mb-8 text-right">
                          <h3 className="font-bold text-brand-dark mb-4 text-center">تفاصيل الجلسة</h3>
                          <div className="space-y-4">
                              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                                  <span className="text-gray-500">المستشار</span>
                                  <span className="font-medium">{booking?.consultant?.user?.name}</span>
                              </div>
                              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                                  <span className="text-gray-500">التخصص</span>
                                  <span className="font-medium">{booking?.consultant?.specialization_ar}</span>
                              </div>
                              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                                  <span className="text-gray-500">التاريخ</span>
                                  <span className="font-medium">{booking?.booking_date?.format("l, d F Y")}</span>
                              </div>
                              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                                  <span className="text-gray-500">الوقت</span>
                                  <span className="font-medium">{/* TODO(blade): date("h:i A",strtotime(booking?.start_time)) */ ""} - {/* TODO(blade): date("h:i A",strtotime(booking?.end_time)) */ ""}</span>
                              </div>
                              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                                  <span className="text-gray-500">المدة</span>
                                  <span className="font-medium">{booking?.duration_minutes} دقيقة</span>
                              </div>
                              <div className="flex items-center justify-between">
                                  <span className="text-gray-500">المبلغ المدفوع</span>
                                  <span className="font-bold text-brand-gold text-xl">{numberFormat(booking?.price)} ر.س</span>
                              </div>
                          </div>
                      </div>
  
                      
                      {booking?.status === "confirmed" ? (<>
                      <div className="bg-brand-gold/10 rounded-xl p-6 mb-8">
                          <h3 className="font-bold text-brand-dark mb-3">
                              <i className="fas fa-video text-brand-gold ml-2"></i>
                              غرفة الاجتماع
                          </h3>
                          <a href={route("video-call.join", { booking: booking })} className="block bg-brand-gold text-brand-dark py-3 px-6 rounded-xl font-bold hover:bg-brand-goldDeep transition text-center">
                              <i className="fas fa-video ml-2"></i>
                              انضم للجلسة الآن
                          </a>
                          <p className="text-sm text-gray-500 mt-3">
                              <i className="fas fa-shield-alt text-green-500 ml-1"></i>
                              جلسة مشفرة وآمنة - مستضافة على سيرفرك
                          </p>
                      </div>
                      </>) : null}
  
                      
                      <div className="text-right mb-8">
                          <h3 className="font-bold text-brand-dark mb-4">الخطوات التالية:</h3>
                          <ul className="space-y-3 text-gray-600">
                              <li className="flex items-center gap-3">
                                  <span className="w-6 h-6 bg-brand-gold/20 rounded-full flex items-center justify-center text-sm font-bold text-brand-gold">1</span>
                                  تم إرسال تأكيد الحجز إلى بريدك الإلكتروني
                              </li>
                              <li className="flex items-center gap-3">
                                  <span className="w-6 h-6 bg-brand-gold/20 rounded-full flex items-center justify-center text-sm font-bold text-brand-gold">2</span>
                                  سيتم تذكيرك قبل موعد الجلسة
                              </li>
                              <li className="flex items-center gap-3">
                                  <span className="w-6 h-6 bg-brand-gold/20 rounded-full flex items-center justify-center text-sm font-bold text-brand-gold">3</span>
                                  انضم للجلسة في الموعد المحدد عبر الرابط أعلاه
                              </li>
                          </ul>
                      </div>
  
                      
                      <div className="flex flex-col sm:flex-row gap-4">
                          <a href={route("consultations.my-bookings")} className="flex-1 bg-brand-DEFAULT text-white py-3 rounded-xl font-bold hover:bg-brand-dark transition text-center">
                              <i className="fas fa-list ml-2"></i>
                              حجوزاتي
                          </a>
                          <a href={route("consultations.index")} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-300 transition text-center">
                              <i className="fas fa-arrow-right ml-2"></i>
                              العودة للمستشارين
                          </a>
                      </div>
                  </div>
              </div>
  
          </div>
      </div>
  </section>
  </>
  
  );
}
