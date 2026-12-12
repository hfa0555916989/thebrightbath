// Generated from resources/views/consultations/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { Pagination } from "@/views/Pagination";
import type { BookingView, ConsultantView, Page } from "@/db/consultations";
import type { SlotDay } from "@/lib/booking/slots";

import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function ConsultationsIndex({ view, consultants }: { view: View; consultants: Page<ConsultantView> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = استشارات فورية
  // @push(analytics) — moved to the page metadata/layout
  

  return (
  <>
  <section className="relative py-20 bg-gradient-to-bl from-brand-dark via-brand-DEFAULT to-brand-dark overflow-hidden">
      <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-64 h-64 bg-brand-gold rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-80 h-80 bg-brand-orange rounded-full blur-3xl"></div>
      </div>
      <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">استشارات فورية</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              احجز جلسة استشارية مع نخبة من المستشارين المتخصصين في الإرشاد المهني
          </p>
      </div>
  </section>
  
  
  <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                  <div className="w-16 h-16 bg-brand-gold/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-brand-gold">1</span>
                  </div>
                  <h3 className="font-bold text-brand-dark mb-2">اختر المستشار</h3>
                  <p className="text-sm text-gray-600">اختر المستشار المناسب حسب تخصصك</p>
              </div>
              <div className="text-center">
                  <div className="w-16 h-16 bg-brand-gold/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-brand-gold">2</span>
                  </div>
                  <h3 className="font-bold text-brand-dark mb-2">حدد الموعد</h3>
                  <p className="text-sm text-gray-600">اختر الوقت المناسب من الجدول</p>
              </div>
              <div className="text-center">
                  <div className="w-16 h-16 bg-brand-gold/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-brand-gold">3</span>
                  </div>
                  <h3 className="font-bold text-brand-dark mb-2">أكمل الدفع</h3>
                  <p className="text-sm text-gray-600">ادفع بشكل آمن عبر البطاقة</p>
              </div>
              <div className="text-center">
                  <div className="w-16 h-16 bg-brand-gold/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-brand-gold">4</span>
                  </div>
                  <h3 className="font-bold text-brand-dark mb-2">انضم للجلسة</h3>
                  <p className="text-sm text-gray-600">استلم رابط الاجتماع عبر البريد</p>
              </div>
          </div>
      </div>
  </section>
  
  
  <section className="py-16">
      <div className="container mx-auto px-4">
          <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-brand-dark mb-4">المستشارون المتاحون</h2>
              <p className="text-gray-600">اختر المستشار الذي يناسب احتياجاتك</p>
          </div>
  
          {consultants.items.length === 0 ? (<>
          <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fas fa-user-tie text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-600 mb-2">لا يوجد مستشارون متاحون حالياً</h3>
              <p className="text-gray-500">يرجى العودة لاحقاً</p>
          </div>
          </>) : (<>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {consultants.items.map((consultant, index) => (<Fragment key={index}>
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition group">
                  
                  {consultant?.is_featured ? (<>
                  <div className="bg-brand-gold text-brand-dark text-center py-2 text-sm font-bold">
                      <i className="fas fa-star ml-1"></i> مستشار مميز
                  </div>
                  </>) : null}
  
                  <div className="p-6">
                      
                      <div className="flex items-center gap-4 mb-6">
                          {consultant?.photo ? (<>
                              <img src={consultant?.photo_url} alt={consultant?.user?.name} className="w-20 h-20 rounded-full object-cover border-4 border-brand-gold/20" />
                          </>) : (<>
                              <div className="w-20 h-20 rounded-full bg-brand-gold/10 flex items-center justify-center border-4 border-brand-gold/20">
                                  <i className="fas fa-user text-3xl text-brand-gold"></i>
                              </div>
                          </>)}
                          <div>
                              <h3 className="text-xl font-bold text-brand-dark">{consultant?.user?.name}</h3>
                              <p className="text-brand-gold font-medium">{consultant?.specialization_ar}</p>
                              <div className="flex items-center gap-2 mt-1">
                                  <div className="flex items-center text-yellow-400">
                                      {Array.from({ length: 4 - 0 + 1 }, (_, i) => i + 0).map((i) => (<Fragment key={i}>
                                          <i className={`fas fa-star text-sm ${i < Math.floor(Number(consultant?.rating)) ? "" : "text-gray-300"}`}></i>
                                      </Fragment>))}
                                  </div>
                                  <span className="text-sm text-gray-500">({consultant?.reviews_count})</span>
                              </div>
                          </div>
                      </div>
  
                      
                      {consultant?.bio_ar ? (<>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{consultant?.bio_ar}</p>
                      </>) : null}
  
                      
                      <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="bg-gray-50 rounded-xl p-3 text-center">
                              <i className="fas fa-briefcase text-brand-gold mb-1"></i>
                              <p className="text-sm text-gray-600">{consultant?.experience_years} سنوات خبرة</p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-3 text-center">
                              <i className="fas fa-users text-brand-gold mb-1"></i>
                              <p className="text-sm text-gray-600">{consultant?.total_sessions} جلسة</p>
                          </div>
                      </div>
  
                      
                      <div className="flex justify-between items-center py-4 border-t border-b border-gray-100 mb-4">
                          <div className="text-center">
                              <p className="text-2xl font-bold text-brand-dark">{numberFormat(consultant?.price_per_30_min)}</p>
                              <p className="text-xs text-gray-500">ر.س / 30 دقيقة</p>
                          </div>
                          <div className="text-center">
                              <p className="text-2xl font-bold text-brand-DEFAULT">{numberFormat(consultant?.price_per_60_min)}</p>
                              <p className="text-xs text-gray-500">ر.س / ساعة</p>
                          </div>
                      </div>
  
                      
                      {user ? (<>
                      <a href={route("consultations.show", { consultant: consultant })} className="block w-full bg-brand-gold text-brand-dark text-center py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                          <i className="fas fa-calendar-check ml-2"></i>
                          احجز موعد
                      </a>
                      </>) : (<>
                      <a href={`${route("login")}?redirect=${route("consultations.show", { consultant: consultant })}`} className="block w-full bg-brand-DEFAULT text-white text-center py-4 rounded-xl font-bold hover:bg-brand-dark transition">
                          <i className="fas fa-sign-in-alt ml-2"></i>
                          سجل دخول للحجز
                      </a>
                      </>)}
                  </div>
              </div>
              </Fragment>))}
          </div>
  
          
          <div className="mt-12">
              <Pagination page={consultants.page} lastPage={consultants.lastPage} path={route("consultations.index")} />
          </div>
          </>)}
      </div>
  </section>
  </>
  
  );
}
