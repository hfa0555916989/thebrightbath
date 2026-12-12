import type { ChapterView } from "@/db/library";
import type { View } from "@/views/context";

/** resources/views/book/locked.blade.php */
export function ChapterLocked({ view, chapter }: { view: View; chapter: ChapterView }) {
  const { route, user } = view;
  return (
    <>
      <section className="relative pt-32 pb-12 bg-gradient-to-br from-gray-600 to-gray-800">
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <i className="fas fa-lock text-3xl text-white"></i>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">{chapter.title || "فصل مقفل"}</h1>
              <span className="inline-flex items-center gap-1 bg-white/20 text-white px-3 py-1 rounded-full text-sm">
                <i className="fas fa-lock"></i>
                يتطلب اشتراك
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="py-20 bg-brand-bg">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-3xl shadow-xl p-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
                <i className="fas fa-lock text-4xl text-gray-400"></i>
              </div>
              <h2 className="text-2xl font-display font-bold text-brand-dark mb-4">هذا الفصل مقفل</h2>
              <p className="text-brand-textMuted mb-8">للوصول إلى هذا المحتوى والاستفادة من جميع فصول الكتاب المهني، يرجى تسجيل الدخول أو التواصل معنا للاشتراك.</p>
              <div className="space-y-4">
                {!user ? (
                  <a href={route("login")} className="block w-full bg-brand-DEFAULT text-white py-4 rounded-xl font-bold hover:bg-brand-dark transition">
                    <i className="fas fa-sign-in-alt ml-2"></i>
                    تسجيل الدخول
                  </a>
                ) : null}
                <a href={route("contact")} className="block w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                  <i className="fas fa-envelope ml-2"></i>
                  تواصل معنا للاشتراك
                </a>
                <a href={route("career-book.index")} className="block w-full border-2 border-brand-border text-brand-textMuted py-4 rounded-xl font-bold hover:border-brand-DEFAULT hover:text-brand-DEFAULT transition">
                  <i className="fas fa-arrow-right ml-2"></i>
                  العودة لفهرس الكتاب
                </a>
              </div>
              <div className="mt-8 pt-8 border-t border-brand-border">
                <p className="text-sm text-brand-textMuted">
                  <i className="fas fa-info-circle ml-1 text-brand-gold"></i>
                  يمكنك قراءة الفصول المجانية بدون اشتراك
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
