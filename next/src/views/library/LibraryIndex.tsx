import type { ChapterView } from "@/db/library";
import type { View } from "@/views/context";

const SAMPLE = ["مقدمة في الإرشاد المهني", "اكتشاف الذات والميول", "أنماط الشخصية المهنية", "اختيار التخصص المناسب", "مهارات البحث عن عمل", "كتابة السيرة الذاتية", "التحضير للمقابلات", "بناء المسار المهني"];

const FREE = <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold"><i className="fas fa-unlock ml-1"></i> مجاني</span>;
const LOCKED = <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold"><i className="fas fa-lock ml-1"></i> مقفل</span>;
const BTN_VIEW = "inline-flex items-center gap-2 bg-gray-200 text-gray-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-300 transition";

/** resources/views/book/index.blade.php (GET /library) */
export function LibraryIndex({ view, chapters }: { view: View; chapters: ChapterView[] }) {
  const { route, user } = view;
  return (
    <>
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-brand-gold via-brand-orange to-brand-orangeDark overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="hero-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="white" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#hero-pattern)" />
          </svg>
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-right">
              <span className="inline-block bg-white/20 backdrop-blur-sm text-white font-bold tracking-widest mb-4 uppercase text-sm px-4 py-2 rounded-full">
                <i className="fas fa-book-open ml-2"></i>
                محتوى حصري
              </span>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">مفاتيح رحلتك المهنية</h1>
              <p className="text-xl text-white/90 mb-8">اكتشف طريقك وابدأ رحلتك</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <a href="#chapters" className="inline-flex items-center justify-center gap-2 bg-white text-brand-dark px-8 py-4 rounded-lg font-bold hover:bg-brand-dark hover:text-white transition shadow-xl">
                  <i className="fas fa-book-reader"></i>
                  <span>ابدأ القراءة</span>
                </a>
              </div>
            </div>
            <div className="text-center">
              <div className="bg-white/20 backdrop-blur-sm rounded-3xl p-8 inline-block">
                <i className="fas fa-book text-[150px] text-white"></i>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-b border-gray-100">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-brand-gold mb-2">{chapters.length}</div>
              <div className="text-brand-textMuted">فصل</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-brand-DEFAULT mb-2">+100</div>
              <div className="text-brand-textMuted">صفحة</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-brand-orange mb-2">مجاني</div>
              <div className="text-brand-textMuted">بعض الفصول</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">PDF</div>
              <div className="text-brand-textMuted">قابل للتحميل</div>
            </div>
          </div>
        </div>
      </section>

      <section id="chapters" className="py-20 bg-brand-bg">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-brand-gold font-bold text-sm tracking-wider uppercase">محتوى الكتاب</span>
            <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mt-3 mb-4">فصول الكتاب</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-brand-gold to-brand-orange mx-auto rounded-full"></div>
          </div>

          <div className="max-w-4xl mx-auto space-y-6">
            {chapters.length > 0
              ? chapters.map((chapter, index) => (
                  <div key={chapter.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition group">
                    <div className="flex items-center">
                      {chapter.cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={chapter.cover_url} alt={chapter.title} className="w-28 h-28 md:w-36 md:h-36 object-cover flex-shrink-0" />
                      ) : (
                        <div className={`w-28 h-28 md:w-36 md:h-36 bg-gradient-to-br ${chapter.is_free ? "from-brand-gold to-brand-orange" : "from-gray-400 to-gray-500"} flex items-center justify-center flex-shrink-0`}>
                          <span className="text-3xl font-bold text-white">{index + 1}</span>
                        </div>
                      )}
                      <div className="flex-1 p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-bold text-brand-dark mb-2 group-hover:text-brand-DEFAULT transition">{chapter.title}</h3>
                            {chapter.excerpt ? <p className="text-brand-textMuted text-sm">{chapter.excerpt}</p> : null}
                          </div>
                          <div className="flex items-center gap-3 mr-4">
                            {chapter.is_free ? (
                              <>
                                {FREE}
                                <a href={route("career-book.show", { slug: chapter.slug })} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-4 py-2 rounded-lg font-bold text-sm hover:bg-brand-goldDeep transition">
                                  اقرأ الآن
                                  <i className="fas fa-arrow-left"></i>
                                </a>
                              </>
                            ) : (
                              <>
                                {LOCKED}
                                {user?.has_book_access ? (
                                  <a href={route("career-book.show", { slug: chapter.slug })} className="inline-flex items-center gap-2 bg-brand-DEFAULT text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-brand-dark transition">
                                    اقرأ الآن
                                    <i className="fas fa-arrow-left"></i>
                                  </a>
                                ) : (
                                  <a href={route("career-book.show", { slug: chapter.slug })} className={BTN_VIEW}>
                                    عرض
                                    <i className="fas fa-arrow-left"></i>
                                  </a>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              : SAMPLE.map((title, i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition group">
                    <div className="flex items-center">
                      <div className={`w-24 h-24 bg-gradient-to-br ${i < 2 ? "from-brand-gold to-brand-orange" : "from-gray-400 to-gray-500"} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-3xl font-bold text-white">{i + 1}</span>
                      </div>
                      <div className="flex-1 p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-bold text-brand-dark mb-2 group-hover:text-brand-DEFAULT transition">{title}</h3>
                            <p className="text-brand-textMuted text-sm">فصل تعليمي شامل مع أمثلة عملية</p>
                          </div>
                          <div className="flex items-center gap-3 mr-4">
                            {i < 2 ? (
                              <>
                                {FREE}
                                <a href="#" className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-4 py-2 rounded-lg font-bold text-sm hover:bg-brand-goldDeep transition">
                                  اقرأ الآن
                                  <i className="fas fa-arrow-left"></i>
                                </a>
                              </>
                            ) : (
                              <>
                                {LOCKED}
                                <a href="#" className={BTN_VIEW}>
                                  عرض
                                  <i className="fas fa-arrow-left"></i>
                                </a>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="bg-gradient-to-br from-brand-DEFAULT to-brand-dark rounded-3xl p-12 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
            <div className="relative z-10">
              <i className="fas fa-unlock-alt text-5xl text-brand-gold mb-6"></i>
              <h2 className="text-3xl font-display font-bold mb-4">احصل على الوصول الكامل</h2>
              <p className="text-gray-300 mb-8 max-w-2xl mx-auto">افتح جميع فصول الكتاب واحصل على محتوى حصري ونصائح متقدمة لتطوير مسارك المهني</p>
              <a href={route("contact")} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-8 py-4 rounded-lg font-bold hover:bg-white transition">
                <span>تواصل معنا للاشتراك</span>
                <i className="fas fa-arrow-left"></i>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
