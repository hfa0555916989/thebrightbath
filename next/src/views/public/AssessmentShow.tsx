// Generated from resources/views/assessments/show.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { SHOW_SCRIPT, SHOW_STYLES } from "./assessmentShowAssets";

/** a question (`text`) or a work-values card (`title`, `description`) */
type Item = Record<string, string | undefined>;

const analytics = (name: string, count: number): string => {
  const n = JSON.stringify(name).slice(1, -1);
  return `document.addEventListener('DOMContentLoaded', function() {
  if (typeof gtag !== 'undefined') {
    gtag('event', 'page_view', { 'page_title': 'صفحة اختبار - ${n}', 'page_location': window.location.href, 'custom_page_name': 'بدء اختبار: ${n}' });
    gtag('event', 'begin_assessment', { 'assessment_name': '${n}', 'questions_count': ${count} });
  }
});`;
};

export function AssessmentShow({ view, assessment, questions, action }: { view: View; assessment: { slug: string; name: string; description: string; duration: string }; questions: Item[]; action: (data: FormData) => Promise<void> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @push(analytics) — moved to the page metadata/layout
  // @push(scripts) — moved to the page metadata/layout
  // @push(styles) — moved to the page metadata/layout
  const options: [number, string][] = [[5, "أوافق بشدة"], [4, "أوافق"], [3, "محايد"], [2, "لا أوافق"], [1, "لا أوافق بشدة"]];
  

  return (
  <>
  <div className="min-h-screen bg-brand-bg py-8">
      <div className="container mx-auto px-4">
          
          
          <div className="bg-gradient-to-l from-brand-dark to-brand-navy rounded-2xl p-8 mb-8 text-white">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                      <h1 className="text-3xl font-bold mb-2">{assessment["name"]}</h1>
                      <p className="text-gray-300">{assessment["description"]}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                      <div className="bg-white/10 backdrop-blur rounded-lg px-4 py-2">
                          <i className="fas fa-clock ml-2 text-brand-gold"></i>
                          {assessment["duration"]}
                      </div>
                      <div className="bg-white/10 backdrop-blur rounded-lg px-4 py-2">
                          <i className="fas fa-question-circle ml-2 text-brand-gold"></i>
                          {questions.length} سؤال
                      </div>
                  </div>
              </div>
          </div>
  
          
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-brand-dark mb-4 flex items-center gap-2">
                  <i className="fas fa-info-circle text-brand-gold"></i>
                  تعليمات الاختبار
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-brand-textMuted">
                  {assessment["slug"] === "career-fit" ? (<>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">1</span>
                      </div>
                      <p>اقرأ كل عبارة بتأنٍّ</p>
                  </div>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">2</span>
                      </div>
                      <p>ضع علامة ✓ على العبارات التي تنطبق عليك فقط</p>
                  </div>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">3</span>
                      </div>
                      <p>لا توجد إجابات صحيحة أو خاطئة — كن صادقاً</p>
                  </div>
                  </>) : assessment["slug"] === "work-values" ? (<>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">1</span>
                      </div>
                      <p>اقرأ وصف كل قيمة مهنية بعناية</p>
                  </div>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">2</span>
                      </div>
                      <p>حدد درجة أهميتها من 1 (غير مهم) إلى 5 (مهم جداً)</p>
                  </div>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">3</span>
                      </div>
                      <p>اختر بناءً على وظيفتك المثالية وليس وظيفتك الحالية</p>
                  </div>
                  </>) : (<>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">1</span>
                      </div>
                      <p>أجب على جميع الأسئلة بصدق حسب ما تشعر به حقاً</p>
                  </div>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">2</span>
                      </div>
                      <p>لا توجد إجابات صحيحة أو خاطئة</p>
                  </div>
                  <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-brand-gold/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-gold font-bold">3</span>
                      </div>
                      <p>اختر الإجابة الأقرب لشخصيتك</p>
                  </div>
                  </>)}
              </div>
          </div>
  
          
          <form action={action} id="assessmentForm">
              
              
              
              <div className="sticky top-20 z-30 bg-white rounded-2xl shadow-lg p-4 mb-8">
                  <div className="flex items-center justify-between mb-2">
                      <span className="text-brand-dark font-medium">تقدم الاختبار</span>
                      <span className="text-brand-gold font-bold" id="progressText">0%</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-brand-gold to-brand-orange transition-all duration-300 rounded-full" id="progressBar" style={cssObject(`width: ${assessment["slug"] === "work-values" ? "100" : "0"}%`)}></div>
                  </div>
                  <div className="text-sm text-brand-textMuted mt-2">
                      تم الإجابة على <span id="answeredCount">{assessment["slug"] === "work-values" ? questions.length : "0"}</span> من {questions.length}
                      {assessment["slug"] === "work-values" ? "قيمة" : "سؤال"}
                  </div>
              </div>
  
              
              {assessment["slug"] === "career-fit" ? (<>
              
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                  <p className="text-brand-textMuted text-sm mb-1">
                      <i className="fas fa-info-circle text-brand-gold ml-1"></i>
                      اقرأ كل عبارة وضع علامة ✓ إذا كانت تنطبق عليك، أو اتركها فارغة إذا لم تنطبق.
                  </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {questions.map((question, index) => (<Fragment key={index}>
                  <label className="cursor-pointer question-card" data-index={index}>
                      <input type="hidden" name={`answers[${index}]`} value="0" />
                      <input type="checkbox" name={`answers[${index}]`} value="1" className="sr-only peer answer-input" />
                      <div className="flex items-center gap-4 bg-white rounded-2xl shadow p-5 border-2 border-gray-200
                                  peer-checked:border-brand-gold peer-checked:bg-brand-gold/5 transition-all hover:border-brand-gold/50">
                          <div className="w-8 h-8 rounded-lg border-2 border-gray-300 peer-checked:border-brand-gold peer-checked:bg-brand-gold
                                      flex items-center justify-center flex-shrink-0 transition-all checkbox-icon">
                              <i className="fas fa-check text-white text-sm hidden check-icon"></i>
                          </div>
                          <span className="text-brand-dark font-medium leading-snug">{question["text"]}</span>
                      </div>
                  </label>
                  </Fragment>))}
              </div>
  
              </>) : assessment["slug"] === "work-values" ? (<>
              
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                  <p className="text-brand-textMuted text-sm">
                      <i className="fas fa-info-circle text-brand-gold ml-1"></i>
                      لكل بطاقة، حدد مدى أهميتها في وظيفتك المثالية من 1 (غير مهم) إلى 5 (مهم جداً).
                  </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {questions.map((card, index) => (<Fragment key={index}>
                  <div className="bg-white rounded-2xl shadow-lg p-5 question-card border-2 border-gray-200 transition-all" data-index={index}>
                      <div className="flex items-start gap-4 mb-4">
                          <div className="w-10 h-10 bg-brand-DEFAULT/10 rounded-xl flex items-center justify-center flex-shrink-0">
                              <i className="fas fa-tag text-brand-DEFAULT text-sm"></i>
                          </div>
                          <div>
                              <h3 className="font-bold text-brand-dark">{card["title"]}</h3>
                              <p className="text-sm text-brand-textMuted mt-1">{card["description"]}</p>
                          </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-brand-textMuted">غير مهم</span>
                          <div className="flex gap-2">
                              {[1,2,3,4,5].map((val) => (<Fragment key={val}>
                              <label className="cursor-pointer">
                                  <input type="radio" name={`answers[${index}]`} value={val} className="sr-only peer answer-input" defaultChecked={val === 3} />
                                  <div className="w-9 h-9 rounded-full border-2 border-gray-300 flex items-center justify-center
                                              text-sm font-bold text-gray-400 transition-all
                                              peer-checked:border-brand-gold peer-checked:bg-brand-gold peer-checked:text-white
                                              hover:border-brand-gold/60">
                                      {val}
                                  </div>
                              </label>
                              </Fragment>))}
                          </div>
                          <span className="text-xs text-brand-textMuted">مهم جداً</span>
                      </div>
                  </div>
                  </Fragment>))}
              </div>
  
              </>) : (<>
              
              <div className="space-y-4">
                  {questions.map((question, index) => (<Fragment key={index}>
                  <div className="bg-white rounded-2xl shadow-lg p-6 question-card" data-index={index}>
                      <div className="flex items-start gap-4">
                          <div className="w-10 h-10 bg-brand-DEFAULT rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
                              {index + 1}
                          </div>
                          <div className="flex-1">
                              <h3 className="text-lg font-medium text-brand-dark mb-4">{question["text"]}</h3>
                              <div className="grid grid-cols-5 gap-2 md:gap-4">
                                  
                                  {options.map(([value, label]) => (<Fragment key={value}>
                                  <label className="cursor-pointer">
                                      <input type="radio" name={`answers[${index}]`} value={value} className="sr-only peer answer-input" required />
                                      <div className="flex flex-col items-center p-2 md:p-4 rounded-xl border-2 border-gray-200 hover:border-brand-gold peer-checked:border-brand-gold peer-checked:bg-brand-gold/10 transition-all">
                                          <div className="w-6 h-6 md:w-8 md:h-8 rounded-full border-2 border-gray-300 peer-checked:border-brand-gold peer-checked:bg-brand-gold flex items-center justify-center mb-1 md:mb-2 transition-all">
                                              <span className="text-xs md:text-sm font-bold text-gray-400 peer-checked:text-white">{value}</span>
                                          </div>
                                          <span className="text-[10px] md:text-xs text-center text-brand-textMuted leading-tight">{label}</span>
                                      </div>
                                  </label>
                                  </Fragment>))}
                              </div>
                          </div>
                      </div>
                  </div>
                  </Fragment>))}
              </div>
              </>)}
  
              
              <div className="bg-white rounded-2xl shadow-lg p-8 mt-8">
                  <div className="text-center">
                      <div className="mb-6">
                          <i className="fas fa-clipboard-check text-5xl text-brand-gold mb-4"></i>
                          <h3 className="text-xl font-bold text-brand-dark mb-2">هل أكملت جميع الأسئلة؟</h3>
                          <p className="text-brand-textMuted">تأكد من الإجابة على جميع الأسئلة قبل إرسال النتائج</p>
                      </div>
                      
                      <div id="submitWarning" className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 hidden">
                          <p className="text-yellow-700">
                              <i className="fas fa-exclamation-triangle ml-2"></i>
                              لم تجب على جميع الأسئلة بعد. يرجى إكمال الاختبار.
                          </p>
                      </div>
                      
                      <button type="submit" id="submitBtn" className="inline-flex items-center justify-center gap-3 bg-brand-gold text-brand-dark px-12 py-4 rounded-xl font-bold text-lg hover:bg-brand-goldDeep transition shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
                          <i className="fas fa-paper-plane"></i>
                          <span>عرض النتائج</span>
                      </button>
                  </div>
              </div>
          </form>
  
      </div>
  </div>
  <style>{SHOW_STYLES}</style>
  <script dangerouslySetInnerHTML={{ __html: SHOW_SCRIPT.replace("__SLUG__", JSON.stringify(assessment.slug)).replace("__TOTAL__", String(questions.length)) }} />
  <script dangerouslySetInnerHTML={{ __html: analytics(assessment.name, questions.length) }} />
  </>
  
  );
}
