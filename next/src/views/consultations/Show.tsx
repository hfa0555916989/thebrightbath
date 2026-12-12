// Generated from resources/views/consultations/show.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { BookingView, ConsultantView, Page } from "@/db/consultations";
import type { SlotDay } from "@/lib/booking/slots";

import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function ConsultantShow({ view, consultant, availableSlots }: { view: View; consultant: ConsultantView; availableSlots: SlotDay[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const title = "حجز موعد مع " + consultant?.user?.name;
  // @push(analytics) — moved to the page metadata/layout
  

  return (
  <>
  <section className="py-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
              
              
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                      {consultant?.photo ? (<>
                          <img src={consultant?.photo_url} alt={consultant?.user?.name} className="w-32 h-32 rounded-2xl object-cover shadow-lg" />
                      </>) : (<>
                          <div className="w-32 h-32 rounded-2xl bg-brand-gold/10 flex items-center justify-center shadow-lg">
                              <i className="fas fa-user text-5xl text-brand-gold"></i>
                          </div>
                      </>)}
                      <div className="flex-1 text-center md:text-right">
                          <h1 className="text-2xl font-bold text-brand-dark mb-2">{consultant?.user?.name}</h1>
                          <p className="text-brand-gold font-medium text-lg mb-3">{consultant?.specialization_ar}</p>
                          {consultant?.bio_ar ? (<>
                          <p className="text-gray-600 mb-4">{consultant?.bio_ar}</p>
                          </>) : null}
                          <div className="flex flex-wrap justify-center md:justify-start gap-4">
                              <span className="px-4 py-2 bg-brand-gold/10 rounded-full text-sm">
                                  <i className="fas fa-briefcase text-brand-gold ml-1"></i>
                                  {consultant?.experience_years} سنوات خبرة
                              </span>
                              <span className="px-4 py-2 bg-green-100 rounded-full text-sm text-green-700">
                                  <i className="fas fa-star text-yellow-500 ml-1"></i>
                                  {consultant?.rating} ({consultant?.reviews_count} تقييم)
                              </span>
                              <span className="px-4 py-2 bg-blue-100 rounded-full text-sm text-blue-700">
                                  <i className="fas fa-users ml-1"></i>
                                  {consultant?.total_sessions} جلسة
                              </span>
                          </div>
                      </div>
                      <div className="text-center bg-gray-50 rounded-xl p-4">
                          <p className="text-sm text-gray-500 mb-2">أسعار الجلسات</p>
                          <div className="space-y-2">
                              <div>
                                  <span className="text-2xl font-bold text-brand-gold">{numberFormat(consultant?.price_per_30_min)}</span>
                                  <span className="text-sm text-gray-500">ر.س / 30 دقيقة</span>
                              </div>
                              <div>
                                  <span className="text-2xl font-bold text-brand-DEFAULT">{numberFormat(consultant?.price_per_60_min)}</span>
                                  <span className="text-sm text-gray-500">ر.س / ساعة</span>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
  
              
              <div className="bg-white rounded-2xl shadow-lg p-6" {...{"x-data": `{ duration: '30', selectedDate: '', selectedSlot: '' }`, "x-init": `$watch('selectedDate', () => selectedSlot = '')`}}>
                  <h2 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
                      <i className="fas fa-calendar-alt text-brand-gold"></i>
                      اختر موعد الجلسة
                  </h2>
  
                  {Object.keys(errors).length > 0 ? (<>
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
                      {Object.values(errors).flat().map((error, index) => (<Fragment key={index}>
                          <p>{error}</p>
                      </Fragment>))}
                  </div>
                  </>) : null}
  
                  {availableSlots.length === 0 ? (<>
                  <div className="text-center py-12">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-calendar-times text-3xl text-gray-400"></i>
                      </div>
                      <h3 className="text-lg font-bold text-gray-600 mb-2">لا توجد مواعيد متاحة حالياً</h3>
                      <p className="text-gray-500">يرجى التواصل مع المستشار مباشرة أو المحاولة لاحقاً</p>
                  </div>
                  </>) : (<>
                  <form action={route("consultations.book", { consultant: consultant })} method="POST">
                      
  
                      
                      <div className="mb-8">
                          <label className="block text-sm font-medium text-gray-700 mb-3">مدة الجلسة</label>
                          <div className="grid grid-cols-2 gap-4">
                              <label className="cursor-pointer">
                                  <input type="radio" name="duration" value="30" className="sr-only peer" {...{"x-model": `duration`}} />
                                  <div className="p-4 border-2 rounded-xl text-center peer-checked:border-brand-gold peer-checked:bg-brand-gold/5 transition">
                                      <p className="text-2xl font-bold text-brand-dark">30 دقيقة</p>
                                      <p className="text-brand-gold font-bold">{numberFormat(consultant?.price_per_30_min)} ر.س</p>
                                  </div>
                              </label>
                              <label className="cursor-pointer">
                                  <input type="radio" name="duration" value="60" className="sr-only peer" {...{"x-model": `duration`}} />
                                  <div className="p-4 border-2 rounded-xl text-center peer-checked:border-brand-gold peer-checked:bg-brand-gold/5 transition">
                                      <p className="text-2xl font-bold text-brand-dark">60 دقيقة</p>
                                      <p className="text-brand-gold font-bold">{numberFormat(consultant?.price_per_60_min)} ر.س</p>
                                  </div>
                              </label>
                          </div>
                      </div>
  
                      
                      <div className="mb-8">
                          <label className="block text-sm font-medium text-gray-700 mb-3">اختر التاريخ</label>
                          <div className="flex gap-3 overflow-x-auto pb-4" style={{ WebkitOverflowScrolling: "touch" }}>
                              {availableSlots.map((day, index) => (<Fragment key={index}>
                              <label className="flex-shrink-0 cursor-pointer">
                                  <input type="radio" name="booking_date" value={day["date"]} className="sr-only peer" {...{"x-model": `selectedDate`, "x-on:change": `selectedSlot = ''`}} />
                                  <div className="w-24 p-3 border-2 rounded-xl text-center peer-checked:border-brand-gold peer-checked:bg-brand-gold/5 transition">
                                      <p className="text-sm text-gray-500">{day["day_name"]}</p>
                                      <p className="text-lg font-bold text-brand-dark">{carbon(day["date"])?.format("d")}</p>
                                      <p className="text-xs text-gray-400">{carbon(day["date"])?.format("M")}</p>
                                  </div>
                              </label>
                              </Fragment>))}
                          </div>
                      </div>
  
                      
                      <div className="mb-8">
                          <label className="block text-sm font-medium text-gray-700 mb-3">اختر الوقت</label>
                          
                          
                          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center" {...{"x-show": `!selectedDate`}}>
                              <i className="fas fa-info-circle text-blue-500 ml-2"></i>
                              <span className="text-blue-700">اختر التاريخ أولاً لعرض الأوقات المتاحة</span>
                          </div>
                          
                          
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3" {...{"x-show": `selectedDate`, "x-transition": ``}}>
                              {availableSlots.map((day, index) => (<Fragment key={index}>
                              <template {...{"x-if": `selectedDate === '${day["date"]}'`}}>
                                  <div className="contents">
                                      {day["slots"].map((slot, index) => (<Fragment key={index}>
                                      <label className="cursor-pointer">
                                          <input type="radio" name="start_time" value={slot["start"]} className="sr-only peer" {...{"x-model": `selectedSlot`}} />
                                          <div className="p-3 border-2 rounded-xl text-center peer-checked:border-brand-gold peer-checked:bg-brand-gold peer-checked:text-brand-dark transition text-sm font-medium hover:border-brand-gold/50">
                                              {slot["formatted"]}
                                          </div>
                                      </label>
                                      </Fragment>))}
                                  </div>
                              </template>
                              </Fragment>))}
                          </div>
                          
                          
                          {availableSlots.map((day, index) => (<Fragment key={index}>
                          <p className="text-sm text-gray-500 mt-2 text-center" {...{"x-show": `selectedDate === '${day["date"]}'`, "x-transition": ``}}>
                              <i className="fas fa-clock text-brand-gold ml-1"></i>
                              {day["slots"].length} موعد متاح
                          </p>
                          </Fragment>))}
                      </div>
  
                      
                      <div className="mb-8">
                          <label className="block text-sm font-medium text-gray-700 mb-3">ملاحظات (اختياري)</label>
                          <textarea name="notes" rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" placeholder="أخبر المستشار بما تريد مناقشته..."></textarea>
                      </div>
  
                      
                      <div className="bg-gray-50 rounded-xl p-4 mb-6" {...{"x-show": `selectedDate && selectedSlot`, "x-transition": ``}}>
                          <h3 className="font-bold text-brand-dark mb-3">ملخص الحجز</h3>
                          <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                  <span className="text-gray-600">المستشار:</span>
                                  <span className="font-medium">{consultant?.user?.name}</span>
                              </div>
                              <div className="flex justify-between">
                                  <span className="text-gray-600">التاريخ:</span>
                                  <span className="font-medium" {...{"x-text": `selectedDate`}}></span>
                              </div>
                              <div className="flex justify-between">
                                  <span className="text-gray-600">الوقت:</span>
                                  <span className="font-medium" {...{"x-text": `selectedSlot`}}></span>
                              </div>
                              <div className="flex justify-between">
                                  <span className="text-gray-600">المدة:</span>
                                  <span className="font-medium" {...{"x-text": `duration + ' دقيقة'`}}></span>
                              </div>
                              <div className="flex justify-between pt-2 border-t border-gray-200">
                                  <span className="font-bold text-brand-dark">الإجمالي:</span>
                                  <span className="font-bold text-brand-gold text-lg" {...{"x-text": `(duration == 30 ? ${consultant?.price_per_30_min} : ${consultant?.price_per_60_min}) + ' ر.س'`}}></span>
                              </div>
                          </div>
                      </div>
  
                      
                      <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition disabled:opacity-50 disabled:cursor-not-allowed" {...{":disabled": `!selectedDate || !selectedSlot`}}>
                          <i className="fas fa-credit-card ml-2"></i>
                          متابعة للدفع
                      </button>
                  </form>
                  </>)}
              </div>
  
          </div>
      </div>
  </section>
  </>
  
  );
}
