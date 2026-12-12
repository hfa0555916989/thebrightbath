import type { PublicModel } from "@/db/publicModels";
import type { View } from "@/views/context";
import { IndexModel } from "./AnalysisForms";

/** resources/views/analysis-models/index.blade.php */
export function AnalysisModelsIndex({ view, models }: { view: View; models: PublicModel[] }) {
  const { route } = view;
  return (
    <>
      <style>{`@media print { .print-hide { display: none !important; } nav, footer, section:first-of-type { display: none !important; } }`}</style>
      <section className="pt-32 pb-12 bg-gradient-to-br from-brand-dark via-brand-DEFAULT to-brand-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 bg-brand-gold rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-brand-orange rounded-full blur-3xl"></div>
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-block bg-brand-gold/20 backdrop-blur-sm text-brand-gold font-bold tracking-widest mb-6 uppercase text-sm px-6 py-2 rounded-full border border-brand-gold/30">
              <i className="fas fa-table ml-2"></i>
              أدوات التحليل المهني
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-6 leading-tight">
              نماذج التحليل الوظيفي
              <span className="text-brand-gold"> والكفاءات</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">أدوات تفاعلية متخصصة تساعدك في تحليل وتقييم كفاءاتك المهنية وتطوير مسارك الوظيفي</p>
          </div>
        </div>
      </section>

      {models.map((model) =>
        model.sheets.length > 0 ? <IndexModel key={model.id} name={model.name} description={model.description} icon={model.icon} color={model.color || "#D4AF37"} sheets={model.sheets} /> : null,
      )}

      {models.length === 0 ? (
        <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
            <div className="text-center py-16 bg-white rounded-2xl max-w-2xl mx-auto">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-folder-open text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد نماذج متاحة حالياً</h3>
              <p className="text-gray-500">سيتم إضافة نماذج جديدة قريباً</p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="py-12 bg-white">
        <div className="container mx-auto px-6">
          <div className="bg-gradient-to-l from-brand-DEFAULT to-brand-dark rounded-3xl p-8 md:p-12 text-center relative overflow-hidden max-w-4xl mx-auto">
            <div className="absolute inset-0 opacity-10">
              <i className="fas fa-chart-line absolute -top-10 -right-10 text-[200px] transform rotate-12 text-white"></i>
            </div>
            <div className="relative z-10">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">هل تحتاج نموذج مخصص؟</h2>
              <p className="text-gray-300 mb-8">تواصل معنا لتصميم نموذج تحليل مخصص يناسب احتياجاتك المهنية</p>
              <a href={route("contact")} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-8 py-4 rounded-xl font-bold hover:bg-white transition shadow-lg">
                <i className="fas fa-envelope"></i>
                تواصل معنا
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
