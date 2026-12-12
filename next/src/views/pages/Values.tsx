// Generated from resources/views/pages/values.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ContentItemView } from "@/db/publicContent";

export function Values({ view, values }: { view: View; values: ContentItemView[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const title = "القيم - الطريق المشرق للتدريب والتطوير";
  const description = "تعرف على القيم الأساسية التي توجه عمل الطريق المشرق للتدريب والتطوير";
  const keywords = "قيمنا، التميز، الأمانة، الإبداع، الشراكة";
  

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
                  <span className="text-brand-gold">القيم</span>
              </nav>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                  قيمنا
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                  القيم التي نؤمن بها وتوجه كل ما نقوم به
              </p>
          </div>
      </section>
  
      
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {values.map((value, index) => (<Fragment key={index}>
                  <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition group">
                      <div className="flex items-start gap-6">
                          <div className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 transition" style={cssObject(`background-color: ${value?.color ?? "#F8C524"}20`)} {...{"x-data": ``, "@mouseenter": `$el.style.backgroundColor='${value?.color ?? "#F8C524"}'`, "@mouseleave": `$el.style.backgroundColor='${value?.color ?? "#F8C524"}20'`}}>
                              <i className={`${value?.icon ?? "fas fa-star"} text-3xl transition`} style={cssObject(`color: ${value?.color ?? "#F8C524"}`)}></i>
                          </div>
                          <div>
                              <h3 className="text-xl font-bold text-brand-dark mb-3">{value?.title}</h3>
                              <p className="text-brand-textMuted leading-relaxed">{value?.body}</p>
                          </div>
                      </div>
                  </div>
                  </Fragment>))}
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-gradient-to-br from-brand-DEFAULT via-brand-dark to-brand-navy text-white">
          <div className="container mx-auto px-6 text-center">
              <h2 className="text-3xl font-display font-bold mb-6">شاركنا قيمنا</h2>
              <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
                  انضم إلى مجتمع الطريق المشرق واكتشف كيف يمكننا مساعدتك في رحلتك المهنية
              </p>
              <a href={route("assessments.index")} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-8 py-4 rounded-lg font-bold hover:bg-white transition">
                  <span>ابدأ رحلتك الآن</span>
                  <i className="fas fa-arrow-left"></i>
              </a>
          </div>
      </section>
  </>
  
  );
}
