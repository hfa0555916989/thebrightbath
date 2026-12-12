// Generated from resources/views/client/results.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { AttemptView } from "@/db/client";
import type { Page } from "@/db/consultations";
import { Pagination } from "@/views/Pagination";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function ClientResults({ view, results }: { view: View; results: Page<AttemptView> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = نتائج اختباراتي
  

  return (
  <>
  <section className="pt-28 pb-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
              <div className="flex justify-between items-center mb-8">
                  <h1 className="text-3xl font-bold text-brand-dark">نتائج اختباراتي</h1>
                  <a href={route("client.dashboard")} className="text-brand-gold hover:underline">
                      <i className="fas fa-arrow-right ml-1"></i> العودة
                  </a>
              </div>
  
              {results.items.length === 0 ? (<>
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <i className="fas fa-clipboard-list text-4xl text-gray-400"></i>
                  </div>
                  <h2 className="text-xl font-bold text-gray-600 mb-2">لم تقم بأي اختبار بعد</h2>
                  <p className="text-gray-500 mb-6">ابدأ بإجراء اختبارات الميول لاكتشاف شخصيتك المهنية</p>
                  <a href={route("assessments.index")} className="bg-brand-gold text-brand-dark px-8 py-3 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                      ابدأ أول اختبار
                  </a>
              </div>
              </>) : (<>
              <div className="space-y-4">
                  {results.items.map((result, index) => (<Fragment key={index}>
                  <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-lg transition">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1">
                              <h3 className="text-xl font-bold text-brand-dark mb-2">{result?.assessment_name}</h3>
                              <p className="text-gray-500 text-sm">
                                  <i className="fas fa-calendar ml-1"></i>
                                  {result?.created_at?.format("Y-m-d")}
                                  <span className="mx-2">|</span>
                                  <i className="fas fa-clock ml-1"></i>
                                  {result?.created_at?.format("h:i A")}
                              </p>
                          </div>
                          <div className="flex items-center gap-4">
                              <div className="text-center px-4">
                                  <p className="text-3xl font-bold text-brand-gold">{result?.type_code}</p>
                                  <p className="text-xs text-gray-500">نتيجتك</p>
                              </div>
                              <a href={route("client.result.show", { attempt: result?.id })} className="bg-brand-gold text-brand-dark px-6 py-3 rounded-xl font-bold hover:bg-brand-goldDeep transition flex items-center gap-2">
                                  <i className="fas fa-eye"></i>
                                  <span>عرض التفاصيل</span>
                              </a>
                          </div>
                      </div>
                      {result?.summary ? (<>
                      <div className="mt-4 pt-4 border-t border-gray-100">
                          <p className="text-sm text-gray-600">{result?.summary}</p>
                      </div>
                      </>) : null}
                  </div>
                  </Fragment>))}
              </div>
  
              <div className="mt-6">
                  <Pagination page={results.page} lastPage={results.lastPage} path={route("client.results")} />
              </div>
              </>)}
          </div>
      </div>
  </section>
  </>
  
  );
}
