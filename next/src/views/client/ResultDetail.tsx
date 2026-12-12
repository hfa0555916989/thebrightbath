// Generated from resources/views/client/result-detail.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";
import type { AttemptView } from "@/db/client";
import type { Interpretation } from "@/lib/client/interpretation";

const MBTI_PAIRS: Record<string, string>[] = [
  { E: "الانفتاح", I: "الانطواء" },
  { S: "الحسي", N: "الحدسي" },
  { T: "التفكير", F: "الشعور" },
  { J: "الحكم", P: "الإدراك" },
];
const INTELLIGENCE_NAMES: Record<string, string> = {
  linguistic: "اللغوي", logical: "المنطقي-الرياضي", spatial: "المكاني", musical: "الموسيقي",
  kinesthetic: "الجسدي-الحركي", interpersonal: "الاجتماعي", intrapersonal: "الذاتي", naturalistic: "الطبيعي",
};
const ANSWER_LABELS: Record<number, string> = { 1: "لا أوافق بشدة", 2: "لا أوافق", 3: "محايد", 4: "أوافق", 5: "أوافق بشدة" };
const ANSWER_TONE: Record<number, string> = { 5: "bg-green-100 text-green-700", 4: "bg-blue-100 text-blue-700", 3: "bg-gray-100 text-gray-700", 2: "bg-orange-100 text-orange-700" };

export function ClientResultDetail({ view, attempt, interpretation }: { view: View; attempt: AttemptView; interpretation: Interpretation | null }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = تفاصيل نتيجة الاختبار
  const scores = attempt.scores_json ?? {};
  const typeCode = attempt.type_code ?? "";
  const topIntelligences = typeCode ? typeCode.split("-") : [];
  const maxOfScores = Object.values(scores).length > 0 ? Math.max(...Object.values(scores).map(Number)) : 1;
  const answers = Array.isArray(attempt.answers_json) ? attempt.answers_json : [];
  const percent = (score: number, max: number) => (max > 0 ? Math.round((score / max) * 100) : 0);

  return (
  <>
  <section className="pt-28 pb-12 bg-brand-bg min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
              
              
              <div className="mb-6">
                  <a href={route("client.results")} className="inline-flex items-center gap-2 text-brand-textMuted hover:text-brand-gold transition">
                      <i className="fas fa-arrow-right"></i>
                      <span>العودة لنتائجي</span>
                  </a>
              </div>
  
              
              <div className="bg-gradient-to-l from-brand-dark to-brand-navy rounded-2xl p-8 mb-8 text-white text-center">
                  <div className="w-20 h-20 bg-brand-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-award text-brand-gold text-4xl"></i>
                  </div>
                  <h1 className="text-3xl font-bold mb-2">{attempt.assessment_name}</h1>
                  <p className="text-gray-300">
                      <i className="fas fa-calendar ml-1"></i>
                      {attempt.created_at?.format("Y-m-d")}
                      <span className="mx-2">|</span>
                      <i className="fas fa-clock ml-1"></i>
                      {attempt.created_at?.format("h:i A")}
                  </p>
              </div>
  
              
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
                  
                  <div className="bg-gradient-to-l from-brand-gold to-brand-orange p-8 text-center">
                      <h2 className="text-2xl font-bold text-brand-dark mb-2">نتيجتك</h2>
                      <div className="text-5xl font-bold text-brand-dark mb-4">{attempt.type_code ?? "-"}</div>
                      
                      {attempt.summary ? (<>
                          <p className="text-brand-dark/80">{attempt.summary}</p>
                      </>) : null}
                  </div>
  
                  
                  <div className="p-8">
                      <h3 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
                          <i className="fas fa-chart-bar text-brand-gold"></i>
                          تفاصيل النتائج
                      </h3>
  
                      {attempt.assessment_slug === "holland" && interpretation ? (<>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                              {interpretation.type === "holland" ? Object.entries(interpretation.dimension_descriptions).map(([code, dim]) => { const score = Number(scores[code] ?? 0); const percentage = percent(score, 35); const isTop = typeCode.length > 0 && typeCode.slice(0, 1) === code; return (<Fragment key={code}>
                                  
                                  <div className={`bg-brand-bg rounded-xl p-4 ${isTop ? "ring-2 ring-brand-gold" : ""}`}>
                                      <div className="flex justify-between items-center mb-2">
                                          <span className="font-bold text-brand-dark">{dim.name}</span>
                                          <span className="text-brand-gold font-bold">{score}</span>
                                      </div>
                                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
                                          <div className="h-full bg-gradient-to-l from-brand-gold to-brand-orange rounded-full" style={cssObject(`width: ${percentage}%`)}></div>
                                      </div>
                                      <p className="text-xs text-brand-textMuted">{dim.description}</p>
                                  </div>
                              </Fragment>); }) : null}
                          </div>
  
                          
                          {interpretation.type === "holland" && interpretation.main_type ? (<>
                          <div className="bg-brand-bg rounded-xl p-6">
                              <h4 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
                                  <i className="fas fa-briefcase text-brand-gold"></i>
                                  الوظائف المقترحة لنمط {interpretation.type === "holland" ? interpretation.main_type?.name : ""}
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                  {(interpretation.type === "holland" ? interpretation.main_type?.careers ?? [] : []).map((career, index) => (<Fragment key={index}>
                                      <span className="bg-white px-4 py-2 rounded-full text-brand-dark border border-brand-border">{career}</span>
                                  </Fragment>))}
                              </div>
                          </div>
                          </>) : null}
  
                      </>) : attempt.assessment_slug === "mbti" && interpretation ? (<>
                          
                          <div className="space-y-6 mb-8">
                              
                              
                              {MBTI_PAIRS.map((pair, index) => { const [left, right] = Object.keys(pair) as [string, string]; const leftScore = Number(scores[left] ?? 0); const rightScore = Number(scores[right] ?? 0); const total = leftScore + rightScore; const leftPercent = total > 0 ? Math.round((leftScore / total) * 100) : 50; return (<Fragment key={index}>
                                  
                                  <div className="bg-brand-bg rounded-xl p-4">
                                      <div className="flex justify-between mb-2">
                                          <span className="font-bold text-brand-dark">{pair[left]} ({left})</span>
                                          <span className="font-bold text-brand-dark">{pair[right]} ({right})</span>
                                      </div>
                                      <div className="h-4 bg-gray-200 rounded-full overflow-hidden flex">
                                          <div className="h-full bg-brand-gold" style={cssObject(`width: ${leftPercent}%`)}></div>
                                          <div className="h-full bg-brand-DEFAULT" style={cssObject(`width: ${100 - leftPercent}%`)}></div>
                                      </div>
                                      <div className="flex justify-between mt-1 text-sm text-brand-textMuted">
                                          <span>{leftPercent}%</span>
                                          <span>{100 - leftPercent}%</span>
                                      </div>
                                  </div>
                              </Fragment>); })}
                          </div>
  
                          
                          {interpretation.type === "mbti" && interpretation.type_info.description ? (<>
                          <div className="bg-brand-bg rounded-xl p-6">
                              <h4 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
                                  <i className="fas fa-user text-brand-gold"></i>
                                  {interpretation.type === "mbti" ? interpretation.type_info.name ?? attempt.type_code : ""}
                              </h4>
                              <p className="text-brand-textMuted leading-relaxed">
                                  {interpretation.type === "mbti" ? interpretation.type_info.description : ""}
                              </p>
                          </div>
                          </>) : null}
  
                      </>) : attempt.assessment_slug === "mi" && interpretation ? (<>
                          
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                              {Object.entries(scores).map(([key, rawScore]) => { const score = Number(rawScore); const percentage = percent(score, 25); const isTop = topIntelligences.includes(key); return (<Fragment key={key}>
                                  
                                  <div className={`bg-brand-bg rounded-xl p-4 ${isTop ? "ring-2 ring-brand-gold" : ""}`}>
                                      <div className="flex justify-between items-center mb-2">
                                          <span className="font-bold text-brand-dark">الذكاء {INTELLIGENCE_NAMES[key] ?? key}</span>
                                          <span className="text-brand-gold font-bold">{score}</span>
                                      </div>
                                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                                          <div className={`h-full ${isTop ? "bg-brand-gold" : "bg-brand-DEFAULT"} rounded-full`} style={cssObject(`width: ${percentage}%`)}></div>
                                      </div>
                                  </div>
                              </Fragment>); })}
                          </div>
  
                          
                          {interpretation.type === "mi" && interpretation.top_intelligences.length > 0 ? (<>
                          <div className="bg-brand-bg rounded-xl p-6">
                              <h4 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
                                  <i className="fas fa-star text-brand-gold"></i>
                                  أقوى ذكاءاتك
                              </h4>
                              <div className="space-y-4">
                                  {(interpretation.type === "mi" ? interpretation.top_intelligences : []).map((intel, index) => (<Fragment key={index}>
                                      <div className="bg-white rounded-lg p-4">
                                          <h5 className="font-bold text-brand-dark mb-2">{intel.name}</h5>
                                          <p className="text-brand-textMuted text-sm mb-3">{intel.description}</p>
                                          <div className="flex flex-wrap gap-2">
                                              {intel.careers.map((career, index) => (<Fragment key={index}>
                                                  <span className="bg-brand-gold/10 text-brand-dark text-xs px-3 py-1 rounded-full">{career}</span>
                                              </Fragment>))}
                                          </div>
                                      </div>
                                  </Fragment>))}
                              </div>
                          </div>
                          </>) : null}
  
                      </>) : (<>
                          
                          {attempt.scores_json ? (<>
                          <div className="space-y-4">
                              
                              {Object.entries(scores).map(([dimension, rawScore]) => { const score = Number(rawScore); return (<Fragment key={dimension}>
                              <div>
                                  <div className="flex justify-between items-center mb-1">
                                      <span className="text-gray-700 font-medium">{dimension}</span>
                                      <span className="text-brand-DEFAULT font-bold">{score}</span>
                                  </div>
                                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                      <div className="h-full bg-gradient-to-l from-brand-gold to-brand-orange rounded-full" style={cssObject(`width: ${(score / maxOfScores) * 100}%`)}></div>
                                  </div>
                              </div>
                              </Fragment>); })}
                          </div>
                          </>) : null}
                      </>)}
                  </div>
              </div>
  
              
              {answers.length > 0 ? (<>
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                  <h3 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
                      <i className="fas fa-list-check text-brand-gold"></i>
                      إجاباتك
                  </h3>
                  
                  <div className="space-y-3">
                      
                      {answers.map((answer, index) => (<Fragment key={index}>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-700">السؤال {index + 1}</span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${ANSWER_TONE[Number(answer)] ?? "bg-red-100 text-red-700"}`}>
                              {ANSWER_LABELS[Number(answer)] ?? String(answer)}
                          </span>
                      </div>
                      </Fragment>))}
                  </div>
              </div>
              </>) : null}
  
              
              <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <a href={route("assessments.show", { slug: attempt.assessment_slug ?? "holland" })} className="flex items-center justify-center gap-3 bg-brand-bg text-brand-dark px-6 py-4 rounded-xl font-bold hover:bg-gray-200 transition">
                          <i className="fas fa-redo"></i>
                          <span>إعادة الاختبار</span>
                      </a>
                      
                      <a href={route("assessments.index")} className="flex items-center justify-center gap-3 bg-brand-DEFAULT text-white px-6 py-4 rounded-xl font-bold hover:bg-brand-dark transition">
                          <i className="fas fa-list"></i>
                          <span>اختبارات أخرى</span>
                      </a>
                      
                      <a href={`https://wa.me/966543494316?text=${encodeURIComponent("السلام عليكم، أكملت " + attempt.assessment_name + " ونتيجتي " + (attempt.type_code ?? "-") + " وأرغب في استشارة")}`} target="_blank" className="flex items-center justify-center gap-3 bg-green-500 text-white px-6 py-4 rounded-xl font-bold hover:bg-green-600 transition">
                          <i className="fab fa-whatsapp"></i>
                          <span>احصل على استشارة</span>
                      </a>
                  </div>
              </div>
  
              
              <div className="mt-8 bg-gradient-to-l from-brand-dark to-brand-navy rounded-2xl p-8 text-white">
                  <div className="text-center max-w-2xl mx-auto">
                      <i className="fas fa-user-tie text-4xl text-brand-gold mb-4"></i>
                      <h3 className="text-2xl font-bold mb-4">احجز جلسة استشارية</h3>
                      <p className="text-gray-300 mb-6">
                          تحدث مع مستشار متخصص لفهم نتائجك بشكل أعمق واكتشاف الخطوات التالية
                      </p>
                      <a href={route("consultations.index")} className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-dark px-8 py-3 rounded-xl font-bold hover:bg-white transition">
                          <i className="fas fa-calendar-check"></i>
                          <span>احجز موعد الآن</span>
                      </a>
                  </div>
              </div>
          </div>
      </div>
  </section>
  </>
  
  );
}
