import type { ChapterView } from "@/db/library";
import type { View } from "@/views/context";

/** shown when a chapter has no content at all (null), exactly as the old view */
const SAMPLE_CONTENT = `
<p class="text-xl text-brand-textMuted mb-8">
    مرحباً بك في هذا الفصل من الكتاب المهني. ستتعلم في هذا الفصل أساسيات الإرشاد المهني وأهميته في حياتك العملية.
</p>

<h2>مقدمة</h2>
<p>
    الإرشاد المهني هو عملية منظمة تهدف إلى مساعدة الأفراد على فهم ذاتهم وقدراتهم وميولهم، ومن ثم اتخاذ قرارات مهنية سليمة تناسب شخصياتهم وتطلعاتهم.
</p>

<h2>أهمية الإرشاد المهني</h2>
<p>
    يكتسب الإرشاد المهني أهمية كبيرة في حياة الفرد لعدة أسباب:
</p>
<ul>
    <li>يساعد على اكتشاف الميول والقدرات الحقيقية</li>
    <li>يوجه الفرد نحو المسار المهني الأنسب</li>
    <li>يقلل من احتمالية الفشل أو التغيير المتكرر للمهنة</li>
    <li>يزيد من الرضا الوظيفي والإنتاجية</li>
</ul>

<h2>خطوات الإرشاد المهني</h2>
<p>
    تمر عملية الإرشاد المهني بعدة خطوات أساسية:
</p>
<ol>
    <li><strong>التقييم الذاتي:</strong> معرفة نقاط القوة والضعف</li>
    <li><strong>استكشاف الخيارات:</strong> البحث عن المجالات المتاحة</li>
    <li><strong>اتخاذ القرار:</strong> اختيار المسار المناسب</li>
    <li><strong>التخطيط والتنفيذ:</strong> وضع خطة عمل واضحة</li>
</ol>

<blockquote>
    "اختر العمل الذي تحبه ولن تضطر للعمل يوماً واحداً في حياتك" - كونفوشيوس
</blockquote>

<h2>الخلاصة</h2>
<p>
    الإرشاد المهني ليس رفاهية بل ضرورة في عالم اليوم المتسارع. استثمر في فهم نفسك وميولك لتبني مستقبلاً مهنياً ناجحاً ومرضياً.
</p>
`;

const CSS = `
.prose h2 { color: #1F3A63; font-weight: 700; font-size: 1.5rem; margin-top: 2rem; margin-bottom: 1rem; }
.prose h3 { color: #1F3A63; font-weight: 600; font-size: 1.25rem; margin-top: 1.5rem; margin-bottom: 0.75rem; }
.prose p { margin-bottom: 1rem; line-height: 1.8; }
.prose ul, .prose ol { margin-bottom: 1rem; padding-right: 1.5rem; }
.prose li { margin-bottom: 0.5rem; }
.prose blockquote { border-right: 4px solid #F8C524; padding-right: 1rem; margin: 1.5rem 0; font-style: italic; color: #6B7280; background: #F5F7FA; padding: 1rem; border-radius: 0.5rem; }
`;

/**
 * resources/views/book/show.blade.php (GET /library/{slug}).
 * Kept as the old page behaves: the controller never passed `$chapters` nor `$previousChapter` to it,
 * so the sidebar lists eight sample entries and the footer link always goes back to the index.
 */
export function ChapterShow({ view, chapter }: { view: View; chapter: ChapterView }) {
  const { route } = view;
  return (
    <>
      <style>{CSS}</style>
      <section className="relative pt-32 pb-12 bg-gradient-to-br from-brand-gold via-brand-orange to-brand-orangeDark">
        <div className="container mx-auto px-6 relative z-10 mb-8">
          <nav className="text-sm text-white/80">
            <a href={route("home")} className="hover:text-white transition">الرئيسية</a>
            <span className="mx-2">/</span>
            <a href={route("career-book.index")} className="hover:text-white transition">الكتاب المهني</a>
            <span className="mx-2">/</span>
            <span className="text-white">{chapter.title}</span>
          </nav>
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0">
              <span className="text-3xl font-bold text-white">{chapter.order}</span>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">{chapter.title}</h1>
              {chapter.is_free ? (
                <span className="inline-flex items-center gap-1 bg-white/20 text-white px-3 py-1 rounded-full text-sm">
                  <i className="fas fa-unlock"></i>
                  فصل مجاني
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {chapter.cover_url ? (
        <section className="bg-white border-b border-gray-100">
          <div className="container mx-auto px-6 py-6">
            <div className="max-w-2xl mx-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={chapter.cover_url} alt={chapter.title} className="w-full rounded-2xl shadow-xl object-cover" style={{ maxHeight: "420px" }} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="py-12 bg-brand-bg">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1 order-2 lg:order-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h3 className="font-bold text-brand-dark mb-4">فصول الكتاب</h3>
                <ul className="space-y-2">
                  {Array.from({ length: 8 }, (_, k) => k + 1).map((i) => (
                    <li key={i}>
                      <a href="#" className={`flex items-center gap-3 p-2 rounded-lg ${i === 1 ? "bg-brand-gold/20 text-brand-dark" : "text-brand-textMuted hover:bg-brand-light"} transition`}>
                        <span className={`w-6 h-6 rounded-full ${i <= 2 ? "bg-brand-gold" : "bg-gray-300"} flex items-center justify-center text-xs text-white font-bold`}>{i}</span>
                        <span className="text-sm truncate">الفصل {i}</span>
                        {i > 2 ? <i className="fas fa-lock text-xs text-gray-400 mr-auto"></i> : null}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-6 border-t border-brand-border">
                  <a href={route("career-book.index")} className="flex items-center gap-2 text-brand-DEFAULT font-medium hover:text-brand-gold transition">
                    <i className="fas fa-arrow-right"></i>
                    العودة للفهرس
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 order-1 lg:order-2">
              <div className="bg-white rounded-2xl shadow-lg p-8 lg:p-12">
                <article className="prose prose-lg max-w-none text-brand-text leading-relaxed" dangerouslySetInnerHTML={{ __html: chapter.content_html ?? SAMPLE_CONTENT }} />
                <div className="mt-12 pt-8 border-t border-brand-border flex justify-between items-center">
                  <span></span>
                  <a href={route("career-book.index")} className="flex items-center gap-2 text-brand-DEFAULT hover:text-brand-gold transition">
                    العودة للفهرس
                    <i className="fas fa-arrow-left"></i>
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
