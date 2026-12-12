import type { DimensionInfo, Interpretation, ValueCard } from "@/lib/assessments/types";
import type { View } from "@/views/context";
import { numberFormat } from "@/views/helpers";

export interface ResultData {
  slug: string;
  assessment: { name: string };
  scores: Record<string, number>;
  type_code: string;
  interpretation: Interpretation;
}

/** PHP urlencode(): spaces as +, everything but -_. percent-encoded */
const urlencode = (text: string): string => encodeURIComponent(text).replace(/[!'()*~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, "+");

/** PHP round(): half away from zero */
const round = (x: number): number => (x < 0 ? -Math.round(-x) : Math.round(x));
const max = (values: number[]): number => (values.length > 0 ? Math.max(...values) : 0);

const PAIRS: [string, string, string, string][] = [
  ["E", "الانفتاح", "I", "الانطواء"],
  ["S", "الحسي", "N", "الحدسي"],
  ["T", "التفكير", "F", "الشعور"],
  ["J", "الحكم", "P", "الإدراك"],
];
const INTELLIGENCE_NAMES: Record<string, string> = {
  linguistic: "اللغوي", logical: "المنطقي-الرياضي", spatial: "المكاني", musical: "الموسيقي",
  kinesthetic: "الجسدي-الحركي", interpersonal: "الاجتماعي", intrapersonal: "الذاتي", naturalistic: "الطبيعي",
};

const analytics = (result: ResultData | null): string => {
  const name = JSON.stringify(result?.assessment.name ?? "الاختبار").slice(1, -1);
  const code = JSON.stringify(result?.type_code ?? "غير محدد").slice(1, -1);
  const events = result
    ? `gtag('event', 'page_view', { 'page_title': 'نتيجة اختبار - ${name}', 'page_location': window.location.href, 'custom_page_name': 'نتيجة اختبار: ${name}' });
    gtag('event', 'complete_assessment', { 'assessment_name': '${name}', 'result_code': '${code}' });`
    : `gtag('event', 'page_view', { 'page_title': 'نتيجة الاختبار - لا توجد نتيجة', 'page_location': window.location.href, 'custom_page_name': 'صفحة نتيجة فارغة' });`;
  return `document.addEventListener('DOMContentLoaded', function() {
  if (typeof gtag !== 'undefined') {
    ${events}
  }
});`;
};

const Careers = ({ careers, pill }: { careers: string[]; pill: string }) => (
  <div className="flex flex-wrap gap-2">
    {careers.map((career, i) => (
      <span key={i} className={pill}>{career}</span>
    ))}
  </div>
);

/** resources/views/assessments/result.blade.php (GET /assessments/{slug}/result) */
export function AssessmentResult({ view, result }: { view: View; result: ResultData | null }) {
  const { route } = view;
  const slug = result?.slug ?? "holland";
  const interp = result?.interpretation as Record<string, unknown> | undefined;

  return (
    <>
      <div className="min-h-screen bg-brand-bg py-8">
        <div className="container mx-auto px-4">
          {!result ? (
            <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg p-8 text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-exclamation-triangle text-red-500 text-3xl"></i>
              </div>
              <h2 className="text-2xl font-bold text-brand-dark mb-4">لا توجد نتيجة</h2>
              <p className="text-gray-600 mb-6">يرجى إكمال الاختبار أولاً للحصول على النتيجة</p>
              <a href={route("assessments.index")} className="inline-block bg-brand-gold text-brand-dark px-8 py-3 rounded-xl font-bold">العودة للاختبارات</a>
            </div>
          ) : (
            <>
              <div className="bg-gradient-to-l from-brand-dark to-brand-navy rounded-2xl p-8 mb-8 text-white text-center">
                <div className="w-20 h-20 bg-brand-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-check-circle text-brand-gold text-4xl"></i>
                </div>
                <h1 className="text-3xl font-bold mb-2">تهانينا! تم إكمال الاختبار</h1>
                <p className="text-gray-300">{result.assessment.name || "الاختبار"}</p>
              </div>

              <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
                <div className="bg-gradient-to-l from-brand-gold to-brand-orange p-8 text-center">
                  <h2 className="text-2xl font-bold text-brand-dark mb-2">نتيجتك</h2>
                  <div className="text-5xl font-bold text-brand-dark mb-4">{result.type_code || "-"}</div>
                  {slug === "mbti" ? (
                    (interp?.type_info as { name?: string } | undefined)?.name ? <p className="text-brand-dark/80 text-xl">{(interp!.type_info as { name: string }).name}</p> : null
                  ) : interp?.summary ? (
                    <p className={`text-brand-dark/80${slug === "work-values" ? " text-lg" : ""}`}>{String(interp.summary)}</p>
                  ) : null}
                </div>

                <div className="p-8">
                  <h3 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
                    <i className="fas fa-chart-bar text-brand-gold"></i>
                    تفاصيل النتائج
                  </h3>

                  {slug === "holland" && interp?.dimension_descriptions ? <Holland result={result} dims={interp.dimension_descriptions as Record<string, DimensionInfo>} /> : null}
                  {slug === "mbti" ? <Mbti result={result} description={(interp?.type_info as { description?: string } | undefined)?.description} /> : null}
                  {slug === "mi" ? <Mi result={result} top={interp?.top_intelligences as DimensionInfo[] | undefined} /> : null}
                  {slug === "career-fit" && interp?.dimensions ? <CareerFit result={result} dims={interp.dimensions as Record<string, DimensionInfo>} /> : null}
                  {slug === "work-values" && interp?.top_cards ? <WorkValues interp={interp} /> : null}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <a href={route("assessments.show", { slug })} className="flex items-center justify-center gap-3 bg-brand-bg text-brand-dark px-6 py-4 rounded-xl font-bold hover:bg-gray-200 transition">
                    <i className="fas fa-redo"></i>
                    <span>إعادة الاختبار</span>
                  </a>
                  <a href={route("assessments.index")} className="flex items-center justify-center gap-3 bg-brand-DEFAULT text-white px-6 py-4 rounded-xl font-bold hover:bg-brand-dark transition">
                    <i className="fas fa-list"></i>
                    <span>اختبارات أخرى</span>
                  </a>
                  <a
                    href={`https://wa.me/966543494316?text=${urlencode(`السلام عليكم، أكملت ${result.assessment.name || "الاختبار"} ونتيجتي ${result.type_code || "-"} وأرغب في استشارة`)}`}
                    target="_blank"
                    className="flex items-center justify-center gap-3 bg-green-500 text-white px-6 py-4 rounded-xl font-bold hover:bg-green-600 transition"
                  >
                    <i className="fab fa-whatsapp"></i>
                    <span>احصل على استشارة</span>
                  </a>
                </div>
              </div>

              <div className="mt-8 bg-gradient-to-l from-brand-dark to-brand-navy rounded-2xl p-8 text-white">
                <div className="text-center max-w-2xl mx-auto">
                  <i className="fas fa-user-tie text-4xl text-brand-gold mb-4"></i>
                  <h3 className="text-2xl font-bold mb-4">احجز جلسة استشارية</h3>
                  <p className="text-gray-300 mb-6">تحدث مع مستشار متخصص لفهم نتائجك بشكل أعمق واكتشاف الخطوات التالية</p>
                  <a href={route("consultations.index")} className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-dark px-8 py-3 rounded-xl font-bold hover:bg-white transition">
                    <i className="fas fa-calendar-check"></i>
                    <span>احجز موعد الآن</span>
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: analytics(result) }} />
    </>
  );
}

function Holland({ result, dims }: { result: ResultData; dims: Record<string, DimensionInfo> }) {
  const top = result.type_code.slice(0, 1);
  const main = dims[top];
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {Object.entries(dims).map(([code, dim]) => {
          const score = result.scores[code] ?? 0;
          return (
            <div key={code} className={`bg-brand-bg rounded-xl p-4 ${result.type_code.length > 0 && top === code ? "ring-2 ring-brand-gold" : ""}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-brand-dark">{dim.name || code}</span>
                <span className="text-brand-gold font-bold">{score}</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-gradient-to-l from-brand-gold to-brand-orange rounded-full" style={{ width: `${round((score / 35) * 100)}%` }}></div>
              </div>
              <p className="text-xs text-brand-textMuted">{dim.description ?? ""}</p>
            </div>
          );
        })}
      </div>
      {result.type_code.length > 0 && main ? (
        <div className="bg-brand-bg rounded-xl p-6">
          <h4 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
            <i className="fas fa-briefcase text-brand-gold"></i>
            الوظائف المقترحة لنمط {main.name ?? ""}
          </h4>
          <Careers careers={main.careers ?? []} pill="bg-white px-4 py-2 rounded-full text-brand-dark border border-brand-border" />
        </div>
      ) : null}
    </>
  );
}

function Mbti({ result, description }: { result: ResultData; description: string | undefined }) {
  return (
    <>
      <div className="space-y-6 mb-8">
        {PAIRS.map(([left, leftName, right, rightName]) => {
          const l = result.scores[left] ?? 0;
          const r = result.scores[right] ?? 0;
          const total = l + r;
          const leftPercent = total > 0 ? round((l / total) * 100) : 50;
          return (
            <div key={left} className="bg-brand-bg rounded-xl p-4">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-brand-dark">{leftName} ({left})</span>
                <span className="font-bold text-brand-dark">{rightName} ({right})</span>
              </div>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden flex">
                <div className="h-full bg-brand-gold" style={{ width: `${leftPercent}%` }}></div>
                <div className="h-full bg-brand-DEFAULT" style={{ width: `${100 - leftPercent}%` }}></div>
              </div>
              <div className="flex justify-between mt-1 text-sm text-brand-textMuted">
                <span>{leftPercent}%</span>
                <span>{100 - leftPercent}%</span>
              </div>
            </div>
          );
        })}
      </div>
      {description !== undefined ? (
        <div className="bg-brand-bg rounded-xl p-6">
          <h4 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
            <i className="fas fa-user text-brand-gold"></i>
            وصف نمط شخصيتك
          </h4>
          <p className="text-brand-textMuted leading-relaxed">{description}</p>
        </div>
      ) : null}
    </>
  );
}

function Mi({ result, top }: { result: ResultData; top: DimensionInfo[] | undefined }) {
  const topKeys = result.type_code.split("-");
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {Object.entries(result.scores).map(([key, score]) => {
          const isTop = topKeys.includes(key);
          return (
            <div key={key} className={`bg-brand-bg rounded-xl p-4 ${isTop ? "ring-2 ring-brand-gold" : ""}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-brand-dark">الذكاء {INTELLIGENCE_NAMES[key] ?? key}</span>
                <span className="text-brand-gold font-bold">{score}</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full ${isTop ? "bg-brand-gold" : "bg-brand-DEFAULT"} rounded-full`} style={{ width: `${round((score / 25) * 100)}%` }}></div>
              </div>
            </div>
          );
        })}
      </div>
      {top ? (
        <div className="bg-brand-bg rounded-xl p-6">
          <h4 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
            <i className="fas fa-star text-brand-gold"></i>
            أقوى ذكاءاتك
          </h4>
          <div className="space-y-4">
            {top.map((intel, i) => (
              <div key={i} className="bg-white rounded-lg p-4">
                <h5 className="font-bold text-brand-dark mb-2">{intel.name ?? ""}</h5>
                <p className="text-brand-textMuted text-sm mb-3">{intel.description ?? ""}</p>
                <Careers careers={intel.careers ?? []} pill="bg-brand-gold/10 text-brand-dark text-xs px-3 py-1 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}

function CareerFit({ result, dims }: { result: ResultData; dims: Record<string, DimensionInfo> }) {
  const cfMax = max(Object.values(result.scores)) || 1;
  const topType = result.type_code.slice(0, 1);
  const main = dims[topType];
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {Object.entries(dims).map(([code, dim]) => {
          const sc = result.scores[code] ?? 0;
          return (
            <div key={code} className={`bg-brand-bg rounded-xl p-4 ${topType === code ? "ring-2 ring-brand-gold" : ""}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-brand-dark text-sm">{dim.name}</span>
                <span className="text-brand-gold font-bold text-lg">{sc}</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-gradient-to-l from-brand-gold to-brand-orange rounded-full" style={{ width: `${cfMax > 0 ? round((sc / cfMax) * 100) : 0}%` }}></div>
              </div>
              <p className="text-xs text-brand-textMuted">{dim.description}</p>
            </div>
          );
        })}
      </div>
      {main ? (
        <div className="bg-brand-bg rounded-xl p-6 mb-4">
          <h4 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
            <i className="fas fa-briefcase text-brand-gold"></i>
            الوظائف المقترحة — {main.name}
          </h4>
          <p className="text-brand-textMuted text-sm mb-4">{main.description}</p>
          <Careers careers={main.careers} pill="bg-white px-4 py-2 rounded-full text-brand-dark border border-brand-border text-sm" />
        </div>
      ) : null}
    </>
  );
}

function WorkValues({ interp }: { interp: Record<string, unknown> }) {
  const topCards = interp.top_cards as ValueCard[];
  const categories = interp.categories as Record<string, { name: string; description: string }>;
  const catAvgs = interp.category_averages as Record<string, number>;
  const dominant = interp.dominant_category as string;
  return (
    <>
      <div className="mb-8">
        <h3 className="font-bold text-brand-dark text-lg mb-4 flex items-center gap-2">
          <i className="fas fa-star text-brand-gold"></i>
          أهم 5 قيم مهنية لديك
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topCards.map((card, rank) => (
            <div key={rank} className={`bg-brand-bg rounded-xl p-5 flex items-start gap-4 ${rank === 0 ? "ring-2 ring-brand-gold" : ""}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-lg ${rank === 0 ? "bg-brand-gold text-brand-dark" : "bg-brand-DEFAULT/10 text-brand-DEFAULT"}`}>{rank + 1}</div>
              <div>
                <h4 className="font-bold text-brand-dark">{card.title}</h4>
                <p className="text-sm text-brand-textMuted mt-1">{card.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-brand-bg rounded-xl p-6">
        <h3 className="font-bold text-brand-dark mb-5 flex items-center gap-2">
          <i className="fas fa-chart-bar text-brand-gold"></i>
          توزيع قيمك المهنية
        </h3>
        <div className="space-y-4">
          {Object.entries(catAvgs).map(([catKey, avg]) => {
            const info = categories[catKey] ?? { name: catKey, description: "" };
            return (
              <div key={catKey} className={catKey === dominant ? "bg-brand-gold/10 rounded-xl p-4" : ""}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-brand-dark text-sm">
                    {info.name}
                    {catKey === dominant ? <span className="text-brand-gold text-xs mr-2">(الأقوى)</span> : null}
                  </span>
                  <span className="text-brand-gold font-bold">{numberFormat(avg, 1)}/5</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-1">
                  <div className="h-full bg-gradient-to-l from-brand-gold to-brand-orange rounded-full" style={{ width: `${round((avg / 5) * 100)}%` }}></div>
                </div>
                <p className="text-xs text-brand-textMuted">{info.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
