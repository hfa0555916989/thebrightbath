// Generated from resources/views/pages/strategic-goals.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ContentItemView } from "@/db/publicContent";

export function StrategicGoals({ view, goals }: { view: View; goals: ContentItemView[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const title = "الأهداف الاستراتيجية - الطريق المشرق للتدريب والتطوير";
  const description = "تعرف على الأهداف الاستراتيجية للطريق المشرق للتدريب والتطوير";
  const keywords = "الأهداف الاستراتيجية، التدريب، التطوير، الإرشاد المهني";
  

  return (
  <>
  <section className="relative pt-32 pb-20 bg-gradient-to-br from-brand-DEFAULT via-brand-dark to-brand-navy overflow-hidden">
          <div className="absolute inset-0 opacity-10">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <pattern id="hero-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                      <circle cx="1" cy="1" r="1" fill="white" />
                  </pattern>
                  <rect width="100%" height="100%" fill="url(#hero-pattern)" />
              </svg>
          </div>
          
          
          <div className="container mx-auto px-6 relative z-10 mb-8">
              <nav className="text-sm text-gray-300">
                  <a href={route("home")} className="hover:text-brand-gold transition">الرئيسية</a>
                  <span className="mx-2">/</span>
                  <span className="text-brand-gold">الأهداف الاستراتيجية</span>
              </nav>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                  الأهداف الاستراتيجية
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                  خارطة طريقنا نحو تحقيق رؤيتنا ورسالتنا
              </p>
          </div>
      </section>
  
      
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="max-w-4xl mx-auto">
                  {goals.map((goal, i) => (<Fragment key={i}>
                  <div className={`flex gap-6 ${i !== goals.length - 1 ? "mb-12" : ""} items-start`}>
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg" style={cssObject(`background-color: ${goal?.color ?? "#F8C524"}`)}>
                          <span className="text-2xl font-bold text-white">{i + 1}</span>
                      </div>
                      <div className="bg-white rounded-2xl p-8 shadow-lg flex-1">
                          <h3 className="text-xl font-bold text-brand-dark mb-4">{goal?.title}</h3>
                          <p className="text-brand-textMuted leading-relaxed mb-4">{goal?.body}</p>
                          {goal.getMeta<string[]>("sub_goals", []).length > 0 ? (<>
                          <ul className="space-y-2 text-brand-textMuted">
                              {goal.getMeta<string[]>("sub_goals", []).map((subGoal, index) => (<Fragment key={index}>
                              <li className="flex items-center gap-2">
                                  <i className="fas fa-check text-brand-gold"></i>
                                  {subGoal}
                              </li>
                              </Fragment>))}
                          </ul>
                          </>) : null}
                      </div>
                  </div>
                  </Fragment>))}
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-white">
          <div className="container mx-auto px-6 text-center">
              <h2 className="text-3xl font-display font-bold text-brand-dark mb-6">كن جزءاً من رحلتنا</h2>
              <p className="text-brand-textMuted mb-8 max-w-2xl mx-auto">
                  انضم إلينا واستفد من خدماتنا المتميزة في الإرشاد المهني والتطوير الوظيفي
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a href={route("assessments.index")} className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-dark px-8 py-4 rounded-lg font-bold hover:bg-brand-goldDeep transition">
                      <span>ابدأ الاختبار</span>
                      <i className="fas fa-arrow-left"></i>
                  </a>
                  <a href={route("contact")} className="inline-flex items-center justify-center gap-2 border-2 border-brand-DEFAULT text-brand-DEFAULT px-8 py-4 rounded-lg font-bold hover:bg-brand-DEFAULT hover:text-white transition">
                      <span>تواصل معنا</span>
                      <i className="fas fa-arrow-left"></i>
                  </a>
              </div>
          </div>
      </section>
  </>
  
  );
}
