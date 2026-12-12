import type { PublicModel } from "@/db/publicModels";
import type { View } from "@/views/context";
import { ShowForm } from "./AnalysisForms";

/** resources/views/analysis-models/show.blade.php */
export function AnalysisModelShow({ view, model }: { view: View; model: PublicModel }) {
  const { route, site_image } = view;
  const color = model.color;
  const sheets = model.sheets;
  return (
    <>
      <style>{`
        .form-input:focus { --tw-ring-color: ${color}; box-shadow: 0 0 0 3px ${color}30; }
        .form-section { padding-bottom: 2rem; border-bottom: 1px solid #e5e7eb; }
        .form-section:last-child { border-bottom: none; padding-bottom: 0; }
        @media print {
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          nav, footer, .print\\:hidden { display: none !important; }
          .container { max-width: 100% !important; padding: 0 !important; }
          .printable-form { box-shadow: none !important; border: none !important; }
          .form-input, select, textarea { border: 1px solid #ccc !important; background: white !important; }
        }
      `}</style>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js" async />
      <section className="pt-32 pb-8 bg-gradient-to-br from-brand-dark via-brand-DEFAULT to-brand-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 rounded-full blur-3xl" style={{ backgroundColor: color }}></div>
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-5xl mx-auto">
            <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6">
              <a href={route("home")} className="hover:text-white transition">الرئيسية</a>
              <i className="fas fa-chevron-left text-xs"></i>
              <a href={route("analysis-models.index")} className="hover:text-white transition">نماذج التحليل</a>
              <i className="fas fa-chevron-left text-xs"></i>
              <span className="text-brand-gold">{model.name}</span>
            </nav>
            <div className="flex items-start gap-6">
              <div className="hidden md:flex w-16 h-16 rounded-2xl items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}30` }}>
                <i className={`fas ${model.icon} text-3xl`} style={{ color }}></i>
              </div>
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">{model.name}</h1>
                <p className="text-gray-300">{sheets.length > 1 ? `يحتوي على ${sheets.length} نماذج - اختر النموذج المطلوب من الأسفل` : "أكمل النموذج التالي وقم بتحميله أو طباعته"}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ShowForm color={color} logo={site_image("site_logo", "images/bright-path-logo.png")} sheets={sheets} backHref={route("analysis-models.index")} />
    </>
  );
}
