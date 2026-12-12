// Generated from resources/views/consultations/waiting-approval.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { BookingView, ConsultantView, Page } from "@/db/consultations";
import type { SlotDay } from "@/lib/booking/slots";

import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function WaitingApproval({ view, booking, paymentsRequired }: { view: View; booking: BookingView; paymentsRequired: boolean }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = بانتظار موافقة المستشار
  // @push(analytics) — moved to the page metadata/layout
  

  return (
  <>
  <div className="min-h-screen bg-gradient-to-br from-brand-bg to-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
          
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              
              <div className="bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-8 text-center">
                  <div className="w-20 h-20 bg-white/30 backdrop-blur rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-clock text-white text-3xl animate-pulse"></i>
                  </div>
                  <h1 className="text-2xl font-bold text-white">بانتظار موافقة المستشار</h1>
                  <p className="text-white/90 mt-2">تم إرسال طلب الحجز للمستشار</p>
              </div>
              
              
              <div className="p-6 sm:p-8">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                      <div className="flex items-start gap-3">
                          <i className="fas fa-info-circle text-amber-500 mt-1"></i>
                          <div>
                              <p className="text-amber-800 font-medium">طلبك قيد المراجعة</p>
                              <p className="text-amber-700 text-sm mt-1">
                                  سيقوم المستشار بمراجعة طلبك والموافقة عليه. {paymentsRequired ? (<>سيتم إشعارك عبر البريد الإلكتروني فور الموافقة لإتمام الدفع.</>) : (<> سيصلك تأكيد الحجز عبر البريد الإلكتروني فور الموافقة.</>)}
                              </p>
                          </div>
                      </div>
                  </div>
                  
                  <h2 className="text-lg font-bold text-gray-800 mb-4">تفاصيل الحجز</h2>
                  
                  <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-600">المستشار</span>
                          <span className="font-semibold text-gray-800">{booking?.consultant?.name}</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-600">التاريخ</span>
                          <span className="font-semibold text-gray-800">{booking?.booking_date?.format("Y-m-d")}</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-600">الوقت</span>
                          <span className="font-semibold text-gray-800" dir="ltr">
                              {/* TODO(blade): date("h:i A",strtotime(booking?.start_time)) */ ""} - {/* TODO(blade): date("h:i A",strtotime(booking?.end_time)) */ ""}
                          </span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-600">المدة</span>
                          <span className="font-semibold text-gray-800">{booking?.duration_minutes} دقيقة</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-brand-gold/10 rounded-lg">
                          <span className="text-gray-600">المبلغ</span>
                          <span className="font-bold text-brand-gold text-lg">{numberFormat(booking?.price, 2)} ر.س</span>
                      </div>
                  </div>
                  
                  <div className="mt-8 border-t pt-6">
                      <h3 className="font-semibold text-gray-700 mb-3">ماذا بعد؟</h3>
                      <div className="space-y-3 text-sm text-gray-600">
                          <div className="flex items-start gap-3">
                              <span className="w-6 h-6 bg-brand-gold/20 text-brand-gold rounded-full flex items-center justify-center text-xs font-bold">1</span>
                              <span>سيراجع المستشار طلبك</span>
                          </div>
                          <div className="flex items-start gap-3">
                              <span className="w-6 h-6 bg-brand-gold/20 text-brand-gold rounded-full flex items-center justify-center text-xs font-bold">2</span>
                              <span>ستتلقى إشعاراً على بريدك الإلكتروني بالموافقة أو الرفض</span>
                          </div>
                          <div className="flex items-start gap-3">
                              <span className="w-6 h-6 bg-brand-gold/20 text-brand-gold rounded-full flex items-center justify-center text-xs font-bold">3</span>
                              <span>{paymentsRequired ? (<>في حالة الموافقة، يمكنك إتمام الدفع لتأكيد الحجز</>) : (<> في حالة الموافقة، يتأكد الحجز مباشرة ويصلك موعد الجلسة</>)}</span>
                          </div>
                      </div>
                  </div>
                  
                  <div className="mt-8 flex flex-col sm:flex-row gap-3">
                      <a href={route("client.dashboard")} className="flex-1 text-center px-6 py-3 bg-brand-DEFAULT text-white rounded-xl font-semibold hover:bg-brand-dark transition">
                          <i className="fas fa-tachometer-alt ml-2"></i>
                          لوحة التحكم
                      </a>
                      <a href={route("consultations.index")} className="flex-1 text-center px-6 py-3 border-2 border-gray-200 text-gray-600 rounded-xl font-semibold hover:border-brand-gold hover:text-brand-gold transition">
                          <i className="fas fa-users ml-2"></i>
                          تصفح المستشارين
                      </a>
                  </div>
              </div>
          </div>
          
          
          <div className="text-center mt-6">
              <p className="text-gray-500 text-sm">
                  رقم الحجز: <span className="font-mono font-semibold text-gray-700">{booking?.booking_number}</span>
              </p>
          </div>
      </div>
  </div>
  </>
  
  );
}
