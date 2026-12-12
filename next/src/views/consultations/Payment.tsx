// Generated from resources/views/consultations/payment.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { BookingView, ConsultantView, Page } from "@/db/consultations";
import type { SlotDay } from "@/lib/booking/slots";

import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function BookingPayment({ view, booking, gatewayConfigured }: { view: View; booking: BookingView; gatewayConfigured: boolean }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = إتمام الدفع
  // @push(analytics) — moved to the page metadata/layout
  

  return (
  <>
  <section className="py-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
              
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  
                  <div className="bg-gradient-to-l from-brand-DEFAULT to-brand-dark p-6 text-white">
                      <h1 className="text-2xl font-bold mb-2">إتمام الدفع</h1>
                      <p className="text-gray-300">رقم الحجز: {booking?.booking_number}</p>
                  </div>
  
                  <div className="p-6">
                      
                      <div className="bg-gray-50 rounded-xl p-4 mb-6">
                          <h3 className="font-bold text-brand-dark mb-4">تفاصيل الحجز</h3>
                          <div className="space-y-3">
                              <div className="flex items-center gap-4">
                                  {booking?.consultant?.photo ? (<>
                                      <img src={booking?.consultant?.photo_url} className="w-14 h-14 rounded-full object-cover" />
                                  </>) : (<>
                                      <div className="w-14 h-14 rounded-full bg-brand-gold/10 flex items-center justify-center">
                                          <i className="fas fa-user text-xl text-brand-gold"></i>
                                      </div>
                                  </>)}
                                  <div>
                                      <p className="font-bold text-brand-dark">{booking?.consultant?.user?.name}</p>
                                      <p className="text-sm text-gray-500">{booking?.consultant?.specialization_ar}</p>
                                  </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-200">
                                  <div>
                                      <p className="text-sm text-gray-500">التاريخ</p>
                                      <p className="font-medium">{booking?.booking_date?.format("Y-m-d")}</p>
                                  </div>
                                  <div>
                                      <p className="text-sm text-gray-500">الوقت</p>
                                      <p className="font-medium">{/* TODO(blade): date("h:i A",strtotime(booking?.start_time)) */ ""}</p>
                                  </div>
                                  <div>
                                      <p className="text-sm text-gray-500">المدة</p>
                                      <p className="font-medium">{booking?.duration_minutes} دقيقة</p>
                                  </div>
                                  <div>
                                      <p className="text-sm text-gray-500">المبلغ</p>
                                      <p className="font-bold text-brand-gold text-xl">{numberFormat(booking?.price)} ر.س</p>
                                  </div>
                              </div>
                          </div>
                      </div>
  
                      
                      <div className="mb-6">
                          <h3 className="font-bold text-brand-dark mb-3">طرق الدفع المقبولة</h3>
                          <p className="text-sm text-gray-600 mb-3">ستنتقل إلى صفحة الدفع الآمنة لمصرف الراجحي، وتختار فيها طريقة الدفع:</p>
                          <div className="flex flex-wrap items-center gap-4 p-4 border rounded-xl bg-gray-50">
                              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Mada_Logo.svg/200px-Mada_Logo.svg.png" className="h-6" alt="مدى" />
                              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Visa.svg/200px-Visa.svg.png" className="h-6" alt="Visa" />
                              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png" className="h-6" alt="Mastercard" />
                              <span className="text-sm text-gray-700"><i className="fab fa-apple"></i> Apple Pay</span>
                          </div>
                      </div>
  
                      
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                          <div className="flex items-start gap-3">
                              <i className="fas fa-info-circle text-blue-600 mt-1"></i>
                              <div className="text-sm text-blue-800">
                                  <p className="font-medium mb-1">ملاحظة هامة:</p>
                                  <p>بعد الدفع يصلك تأكيد بالبريد، ثم تذكير قبل الجلسة بيوم وبساعة. تدخل الجلسة من "جلساتي" قبل موعدها بـ 10 دقائق. يمكنك إلغاء الحجز واسترداد المبلغ إلى بطاقتك قبل الموعد بساعتين على الأقل.</p>
                              </div>
                          </div>
                      </div>
  
                      
                      <form action={route("payment.initiate", { booking: booking })} method="POST">
                          
                          <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                              <i className="fas fa-lock ml-2"></i>
                              ادفع {numberFormat(booking?.price)} ر.س
                          </button>
                      </form>
  
                      
                      <p className="text-center text-sm text-gray-500 mt-4">
                          <i className="fas fa-shield-alt ml-1"></i>
                          جميع المعاملات مؤمنة ومشفرة
                      </p>
                  </div>
              </div>
  
          </div>
      </div>
  </section>
  </>
  
  );
}
