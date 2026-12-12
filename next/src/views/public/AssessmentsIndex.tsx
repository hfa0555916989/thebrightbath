// Generated from resources/views/assessments/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

const ANALYTICS = `document.addEventListener('DOMContentLoaded', function() {
  if (typeof gtag !== 'undefined') {
    gtag('event', 'page_view', { 'page_title': 'صفحة الاختبارات', 'page_location': window.location.href, 'custom_page_name': 'صفحة الاختبارات - عرض جميع الاختبارات المتاحة' });
    gtag('event', 'view_item_list', { 'item_list_name': 'اختبارات الميول المهنية', 'items': [
      { 'item_name': 'اختبار هولاند RIASEC', 'item_category': 'اختبارات' },
      { 'item_name': 'اختبار الشخصية MBTI', 'item_category': 'اختبارات' },
      { 'item_name': 'الذكاءات المتعددة', 'item_category': 'اختبارات' },
      { 'item_name': 'القيم المهنية', 'item_category': 'اختبارات' },
      { 'item_name': 'الملاءمة المهنية', 'item_category': 'اختبارات' } ] });
  }
});`;

const ITEMS: [string, string][] = [
  ["اختبار هولاند (RIASEC)", "اكتشف ميولك المهنية وفقاً لنظرية RIASEC"],
  ["اختبار الشخصية (MBTI)", "تعرف على نمط شخصيتك من 16 نمط"],
  ["الذكاءات المتعددة", "اكتشف أنواع ذكائك المتعددة"],
  ["القيم المهنية", "تعرف على قيمك في بيئة العمل"],
  ["الملاءمة المهنية", "اكتشف المجالات الأكثر ملاءمة لك"],
];
const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "اختبارات الميول المهنية - الطريق المشرق",
  description: "اختبارات علمية معتمدة لاكتشاف الميول والشخصية المهنية",
  numberOfItems: 5,
  itemListElement: ITEMS.map(([name, description], i) => ({ "@type": "ListItem", position: i + 1, name, description })),
};

export function AssessmentsIndex({ view, dbImages }: { view: View; dbImages: Record<string, string | null> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @push(analytics) — moved to the page metadata/layout
  // @push(schema) — moved to the page metadata/layout
  const hollandImg = dbImages["holland"] ?? null;
  const mbtiImg = dbImages["mbti"] ?? null;
  const miImg = dbImages["mi"] ?? null;
  const wvImg = dbImages["work-values"] ?? null;
  const cfImg = dbImages["career-fit"] ?? null;
  

  return (
  <>
  {!user ? (<>
      <div className="bg-gradient-to-l from-brand-gold to-brand-goldDeep py-4 sticky top-[72px] z-30">
          <div className="container mx-auto px-6">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
                  <div className="flex items-center gap-3">
                      <i className="fas fa-lock text-brand-dark text-xl"></i>
                      <span className="text-brand-dark font-bold">للوصول إلى الاختبارات، يجب تسجيل الدخول أولاً</span>
                  </div>
                  <div className="flex gap-3">
                      <a href={route("register")} className="inline-flex items-center gap-2 bg-brand-dark text-white px-5 py-2 rounded-lg font-medium hover:bg-brand-navy transition">
                          <i className="fas fa-user-plus"></i>
                          <span>تسجيل جديد</span>
                      </a>
                      <a href={route("login")} className="inline-flex items-center gap-2 bg-white text-brand-dark px-5 py-2 rounded-lg font-medium hover:bg-gray-100 transition">
                          <i className="fas fa-sign-in-alt"></i>
                          <span>تسجيل الدخول</span>
                      </a>
                  </div>
              </div>
          </div>
      </div>
      </>) : null}
  
      
      <header className="relative py-32 bg-brand-dark overflow-hidden">
          <div className="absolute inset-0">
              <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" alt="اختبارات الميول المهنية" className="w-full h-full object-cover opacity-30" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-l from-brand-dark via-brand-dark/90 to-brand-dark/70"></div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <span className="inline-block bg-brand-gold/20 backdrop-blur-sm text-brand-gold px-6 py-2 rounded-full text-sm font-bold mb-6">
                  اكتشف ميولك
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-6">
                  اختبارات <span className="text-brand-gold">الميول المهنية</span>
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                  اختبارات علمية معتمدة تساعدك على اكتشاف شخصيتك المهنية وتحديد المسار الوظيفي المناسب لك
              </p>
          </div>
      </header>
  
      
      <section className="py-16 bg-white">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="order-2 lg:order-1">
                      <h2 className="text-3xl font-display font-bold text-brand-dark mb-6">
                          لماذا اختبارات الميول المهنية؟
                      </h2>
                      <p className="text-brand-textMuted leading-relaxed mb-6">
                          تساعدك اختباراتنا المعتمدة دولياً على فهم ميولك وقدراتك الحقيقية، مما يمكنك من اتخاذ قرارات مهنية صحيحة تناسب شخصيتك وتطلعاتك.
                      </p>
                      <div className="space-y-4">
                          <div className="flex items-start gap-4">
                              <div className="w-10 h-10 bg-brand-gold/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <i className="fas fa-check text-brand-gold"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark">اختبارات موثوقة</h3>
                                  <p className="text-sm text-brand-textMuted">مبنية على نظريات علمية معتمدة عالمياً</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-4">
                              <div className="w-10 h-10 bg-brand-gold/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <i className="fas fa-check text-brand-gold"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark">نتائج فورية</h3>
                                  <p className="text-sm text-brand-textMuted">تحصل على تقرير مفصل بعد إكمال الاختبار مباشرة</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-4">
                              <div className="w-10 h-10 bg-brand-gold/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <i className="fas fa-check text-brand-gold"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark">تقارير مفصلة</h3>
                                  <p className="text-sm text-brand-textMuted">تحليل شامل لميولك مع توصيات مهنية</p>
                              </div>
                          </div>
                      </div>
                  </div>
                  <div className="order-1 lg:order-2 relative">
                      <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="شخص يجري اختبار الميول" className="w-full h-[400px] object-cover rounded-2xl shadow-2xl" />
                      <div className="absolute -bottom-6 -right-6 bg-brand-gold rounded-2xl p-6 shadow-xl">
                          <div className="text-4xl font-bold text-brand-dark">+5000</div>
                          <div className="text-brand-dark/80">مستفيد من اختباراتنا</div>
                      </div>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                  <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                      اختباراتنا
                  </span>
                  <h2 className="text-3xl font-display font-bold text-brand-dark mb-4">اختر الاختبار المناسب لك</h2>
                  <p className="text-brand-textMuted max-w-2xl mx-auto">مجموعة متنوعة من الاختبارات العلمية لاكتشاف جوانب مختلفة من شخصيتك المهنية</p>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  
                  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 group">
                      <div className="relative h-56 overflow-hidden">
                          <img src={hollandImg ? storageAsset(hollandImg) : "https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"} alt="اختبار هولاند للميول المهنية" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                          <div className="absolute top-4 right-4 bg-brand-gold text-brand-dark text-xs px-3 py-1 rounded-full font-bold">
                              الأكثر شعبية
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                          <div className="absolute bottom-4 right-4 left-4">
                              <h3 className="text-xl font-bold text-white">اختبار هولاند (RIASEC)</h3>
                          </div>
                      </div>
                      <div className="p-6">
                          <p className="text-brand-textMuted mb-4">
                              اكتشف ميولك المهنية وفقاً لنظرية RIASEC الشهيرة التي تصنف الشخصيات إلى 6 أنماط رئيسية.
                          </p>
                          <ul className="text-sm text-brand-textMuted space-y-2 mb-6">
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-clock text-brand-gold"></i>
                                  <span>15-20 دقيقة</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-question-circle text-brand-gold"></i>
                                  <span>60 سؤال</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-file-pdf text-brand-gold"></i>
                                  <span>تقرير PDF مفصل</span>
                              </li>
                          </ul>
                          {user ? (<>
                              <a href={route("assessments.show", { slug: "holland" })} className="block w-full text-center bg-brand-gold text-brand-dark py-3 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                                  <i className="fas fa-play ml-2"></i>
                                  ابدأ الاختبار
                              </a>
                          </>) : (<>
                              <a href={route("login")} className="block w-full text-center bg-gray-200 text-brand-textMuted py-3 rounded-xl font-bold hover:bg-brand-gold hover:text-brand-dark transition">
                                  <i className="fas fa-lock ml-2"></i>
                                  سجل دخولك للبدء
                              </a>
                          </>)}
                      </div>
                  </div>
  
                  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 group">
                      <div className="relative h-56 overflow-hidden">
                          <img src={mbtiImg ? storageAsset(mbtiImg) : "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"} alt="اختبار الشخصية MBTI" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                          <div className="absolute bottom-4 right-4 left-4">
                              <h3 className="text-xl font-bold text-white">اختبار الشخصية (MBTI)</h3>
                          </div>
                      </div>
                      <div className="p-6">
                          <p className="text-brand-textMuted mb-4">
                              تعرف على نمط شخصيتك من بين 16 نمطاً مختلفاً، وكيف يؤثر ذلك على اختياراتك المهنية.
                          </p>
                          <ul className="text-sm text-brand-textMuted space-y-2 mb-6">
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-clock text-brand-gold"></i>
                                  <span>20-25 دقيقة</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-question-circle text-brand-gold"></i>
                                  <span>70 سؤال</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-file-pdf text-brand-gold"></i>
                                  <span>تقرير PDF مفصل</span>
                              </li>
                          </ul>
                          {user ? (<>
                              <a href={route("assessments.show", { slug: "mbti" })} className="block w-full text-center bg-brand-DEFAULT text-white py-3 rounded-xl font-bold hover:bg-brand-dark transition">
                                  <i className="fas fa-play ml-2"></i>
                                  ابدأ الاختبار
                              </a>
                          </>) : (<>
                              <a href={route("login")} className="block w-full text-center bg-gray-200 text-brand-textMuted py-3 rounded-xl font-bold hover:bg-brand-DEFAULT hover:text-white transition">
                                  <i className="fas fa-lock ml-2"></i>
                                  سجل دخولك للبدء
                              </a>
                          </>)}
                      </div>
                  </div>
  
                  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 group">
                      <div className="relative h-56 overflow-hidden">
                          <img src={miImg ? storageAsset(miImg) : "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"} alt="اختبار الذكاءات المتعددة" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                          <div className="absolute bottom-4 right-4 left-4">
                              <h3 className="text-xl font-bold text-white">الذكاءات المتعددة</h3>
                          </div>
                      </div>
                      <div className="p-6">
                          <p className="text-brand-textMuted mb-4">
                              اكتشف أنواع ذكائك المتعددة وكيف يمكنك استثمارها في حياتك المهنية والشخصية.
                          </p>
                          <ul className="text-sm text-brand-textMuted space-y-2 mb-6">
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-clock text-brand-gold"></i>
                                  <span>15-20 دقيقة</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-question-circle text-brand-gold"></i>
                                  <span>56 سؤال</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-file-pdf text-brand-gold"></i>
                                  <span>تقرير PDF مفصل</span>
                              </li>
                          </ul>
                          {user ? (<>
                              <a href={route("assessments.show", { slug: "mi" })} className="block w-full text-center bg-brand-DEFAULT text-white py-3 rounded-xl font-bold hover:bg-brand-dark transition">
                                  <i className="fas fa-play ml-2"></i>
                                  ابدأ الاختبار
                              </a>
                          </>) : (<>
                              <a href={route("login")} className="block w-full text-center bg-gray-200 text-brand-textMuted py-3 rounded-xl font-bold hover:bg-brand-DEFAULT hover:text-white transition">
                                  <i className="fas fa-lock ml-2"></i>
                                  سجل دخولك للبدء
                              </a>
                          </>)}
                      </div>
                  </div>
  
                  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 group">
                      <div className="relative h-56 overflow-hidden">
                          <img src={wvImg ? storageAsset(wvImg) : "https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"} alt="اختبار القيم المهنية" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                          <div className="absolute top-4 right-4 bg-brand-DEFAULT text-white text-xs px-3 py-1 rounded-full font-bold">
                              جديد
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                          <div className="absolute bottom-4 right-4 left-4">
                              <h3 className="text-xl font-bold text-white">القيم المهنية</h3>
                          </div>
                      </div>
                      <div className="p-6">
                          <p className="text-brand-textMuted mb-4">
                              تعرف على قيمك المهنية وما الذي يحفزك في بيئة العمل ويشعرك بالرضا الوظيفي.
                          </p>
                          <ul className="text-sm text-brand-textMuted space-y-2 mb-6">
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-clock text-brand-gold"></i>
                                  <span>10-15 دقيقة</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-question-circle text-brand-gold"></i>
                                  <span>20 بطاقة</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-file-pdf text-brand-gold"></i>
                                  <span>تقرير PDF مفصل</span>
                              </li>
                          </ul>
                          {user ? (<>
                              <a href={route("assessments.show", { slug: "work-values" })} className="block w-full text-center bg-brand-DEFAULT text-white py-3 rounded-xl font-bold hover:bg-brand-dark transition">
                                  <i className="fas fa-play ml-2"></i>
                                  ابدأ الاختبار
                              </a>
                          </>) : (<>
                              <a href={route("login")} className="block w-full text-center bg-gray-200 text-brand-textMuted py-3 rounded-xl font-bold hover:bg-brand-DEFAULT hover:text-white transition">
                                  <i className="fas fa-lock ml-2"></i>
                                  سجل دخولك للبدء
                              </a>
                          </>)}
                      </div>
                  </div>
  
                  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 group">
                      <div className="relative h-56 overflow-hidden">
                          <img src={cfImg ? storageAsset(cfImg) : "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"} alt="اختبار الملاءمة المهنية" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                          <div className="absolute bottom-4 right-4 left-4">
                              <h3 className="text-xl font-bold text-white">الملاءمة المهنية</h3>
                          </div>
                      </div>
                      <div className="p-6">
                          <p className="text-brand-textMuted mb-4">
                              اكتشف المجالات المهنية الأكثر ملاءمة لشخصيتك وقدراتك واهتماماتك.
                          </p>
                          <ul className="text-sm text-brand-textMuted space-y-2 mb-6">
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-clock text-brand-gold"></i>
                                  <span>15-20 دقيقة</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-question-circle text-brand-gold"></i>
                                  <span>42 سؤال</span>
                              </li>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-file-pdf text-brand-gold"></i>
                                  <span>تقرير PDF مفصل</span>
                              </li>
                          </ul>
                          {user ? (<>
                              <a href={route("assessments.show", { slug: "career-fit" })} className="block w-full text-center bg-brand-DEFAULT text-white py-3 rounded-xl font-bold hover:bg-brand-dark transition">
                                  <i className="fas fa-play ml-2"></i>
                                  ابدأ الاختبار
                              </a>
                          </>) : (<>
                              <a href={route("login")} className="block w-full text-center bg-gray-200 text-brand-textMuted py-3 rounded-xl font-bold hover:bg-brand-DEFAULT hover:text-white transition">
                                  <i className="fas fa-lock ml-2"></i>
                                  سجل دخولك للبدء
                              </a>
                          </>)}
                      </div>
                  </div>
  
                  
                  <div className="bg-gradient-to-br from-brand-dark to-brand-navy rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 relative">
                      <div className="absolute top-4 right-4 bg-brand-gold text-brand-dark text-xs px-3 py-1 rounded-full font-bold">
                          <i className="fas fa-crown ml-1"></i>
                          باقة شاملة
                      </div>
                      <div className="p-8 pt-12">
                          <div className="w-16 h-16 bg-brand-gold/20 rounded-2xl flex items-center justify-center mb-6">
                              <i className="fas fa-gem text-3xl text-brand-gold"></i>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-4">الباقة الشاملة</h3>
                          <p className="text-gray-300 mb-6">
                              احصل على جميع الاختبارات مع تقرير تفصيلي شامل وجلسة إرشادية مجانية مع مستشار متخصص.
                          </p>
                          <ul className="text-gray-300 space-y-3 mb-8">
                              <li className="flex items-center gap-3">
                                  <i className="fas fa-check-circle text-brand-gold"></i>
                                  <span>جميع الاختبارات (5 اختبارات)</span>
                              </li>
                              <li className="flex items-center gap-3">
                                  <i className="fas fa-check-circle text-brand-gold"></i>
                                  <span>تقرير تكاملي شامل</span>
                              </li>
                              <li className="flex items-center gap-3">
                                  <i className="fas fa-check-circle text-brand-gold"></i>
                                  <span>جلسة إرشادية مجانية</span>
                              </li>
                              <li className="flex items-center gap-3">
                                  <i className="fas fa-check-circle text-brand-gold"></i>
                                  <span>خطة تطوير مهني</span>
                              </li>
                          </ul>
                          <a href={route("contact")} className="block w-full text-center bg-brand-gold text-brand-dark py-3 rounded-xl font-bold hover:bg-white transition">
                              تواصل معنا للحصول عليها
                          </a>
                      </div>
                  </div>
  
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                  <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                      كيف يعمل
                  </span>
                  <h2 className="text-3xl font-display font-bold text-brand-dark mb-4">خطوات بسيطة للبدء</h2>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  <div className="text-center">
                      <div className="w-20 h-20 bg-brand-gold rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <span className="text-3xl font-bold text-brand-dark">1</span>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">سجّل حسابك</h3>
                      <p className="text-sm text-brand-textMuted">أنشئ حساب مجاني للوصول للاختبارات</p>
                  </div>
                  <div className="text-center">
                      <div className="w-20 h-20 bg-brand-DEFAULT rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <span className="text-3xl font-bold text-white">2</span>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">اختر الاختبار</h3>
                      <p className="text-sm text-brand-textMuted">اختر الاختبار الذي يناسب احتياجاتك</p>
                  </div>
                  <div className="text-center">
                      <div className="w-20 h-20 bg-brand-orange rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <span className="text-3xl font-bold text-white">3</span>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">أجب على الأسئلة</h3>
                      <p className="text-sm text-brand-textMuted">أجب بصراحة للحصول على نتائج دقيقة</p>
                  </div>
                  <div className="text-center">
                      <div className="w-20 h-20 bg-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <span className="text-3xl font-bold text-white">4</span>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">احصل على النتائج</h3>
                      <p className="text-sm text-brand-textMuted">استلم تقريرك المفصل فوراً</p>
                  </div>
                  <div className="text-center">
                      <div className="w-20 h-20 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <span className="text-3xl font-bold text-white">5</span>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">ابدأ رحلتك</h3>
                      <p className="text-sm text-brand-textMuted">اتخذ قراراتك المهنية بثقة</p>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0">
              <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" alt="فريق عمل" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-brand-dark/90"></div>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <h2 className="text-3xl lg:text-4xl font-display font-bold text-white mb-6">
                  هل لديك استفسار حول اختباراتنا؟
              </h2>
              <p className="text-gray-300 mb-10 max-w-2xl mx-auto">
                  فريقنا جاهز لمساعدتك في اختيار الاختبار المناسب أو الإجابة على أي استفسار
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a href={route("contact")} className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-dark px-10 py-4 font-bold rounded-xl hover:bg-white transition duration-300 shadow-xl">
                      <i className="fas fa-comments"></i>
                      <span>تواصل معنا</span>
                  </a>
                  <a href="https://wa.me/966543494316?text=السلام%20عليكم،%20أرغب%20في%20الاستفسار%20عن%20خدماتكم" target="_blank" className="inline-flex items-center justify-center gap-2 bg-green-500 text-white px-10 py-4 font-bold rounded-xl hover:bg-green-600 transition duration-300">
                      <i className="fab fa-whatsapp text-xl"></i>
                      <span>واتساب</span>
                  </a>
              </div>
          </div>
      </section>
  <script dangerouslySetInnerHTML={{ __html: ANALYTICS }} />
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
  </>
  
  );
}
