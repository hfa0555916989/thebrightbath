// Generated from resources/views/pages/vision-mission.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";

export function VisionMission({ view }: { view: View }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const title = "الرؤية والرسالة - الطريق المشرق للتدريب والتطوير";
  const description = "تعرف على رؤية ورسالة الطريق المشرق للتدريب والتطوير في مجال الإرشاد المهني";
  const keywords = "رؤية، رسالة، الطريق المشرق، التدريب والتطوير";
  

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
                  <span className="text-brand-gold">الرؤية والرسالة</span>
              </nav>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                  الرؤية والرسالة
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                  نطمح لأن نكون الخيار الأول في الإرشاد المهني والتطوير الوظيفي
              </p>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="relative">
                      <div className="bg-gradient-to-br from-brand-gold to-brand-orange rounded-2xl p-16 shadow-2xl text-center">
                          <i className="fas fa-eye text-8xl text-white/90 mb-6"></i>
                      </div>
                      <div className="absolute -bottom-6 -left-6 w-48 h-48 bg-brand-gold/20 rounded-2xl -z-10"></div>
                  </div>
                  <div>
                      <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                          <i className="fas fa-eye ml-2"></i>
                          رؤيتنا
                      </span>
                      <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-6">{setting("vision_title","نحو مستقبل مهني مشرق للجميع")}</h2>
                      <p className="text-brand-textMuted leading-relaxed text-lg mb-6">
                          {setting("vision_text","أن تكون الطريق المشرق مرجعًا مميزًا في التدريب والتطوير في مجال الموارد البشرية والإرشاد المهني.")}
                      </p>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div>
                      <span className="inline-block bg-brand-DEFAULT/20 text-brand-DEFAULT px-4 py-2 rounded-full text-sm font-bold mb-4">
                          <i className="fas fa-bullseye ml-2"></i>
                          رسالتنا
                      </span>
                      <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-6">{setting("mission_title","تمكين الأفراد والمؤسسات")}</h2>
                      <p className="text-brand-textMuted leading-relaxed text-lg mb-6">
                          {setting("mission_text","نسعى لتمكين الأفراد والمؤسسات من خلال تقديم برامج تدريبية متخصصة.")}
                      </p>
                      <ul className="space-y-4">
                          {[1,2,3,4].map((i, index) => (<Fragment key={index}>
                          {setting("mission_bullet{i}") ? (<>
                          <li className="flex items-start gap-3">
                              <i className="fas fa-check-circle text-brand-gold text-xl mt-1"></i>
                              <span className="text-brand-dark">{setting("mission_bullet{i}")}</span>
                          </li>
                          </>) : null}
                          </Fragment>))}
                      </ul>
                  </div>
                  <div className="relative">
                      <div className="bg-gradient-to-br from-brand-DEFAULT to-brand-dark rounded-2xl p-16 shadow-2xl text-center">
                          <i className="fas fa-bullseye text-8xl text-white/90 mb-6"></i>
                      </div>
                      <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-brand-DEFAULT/20 rounded-2xl -z-10"></div>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6 text-center">
              <h2 className="text-3xl font-display font-bold text-brand-dark mb-8">قيمنا تقود عملنا</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-10">
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                      <i className="fas fa-medal text-3xl text-brand-gold mb-3"></i>
                      <h3 className="font-bold text-brand-dark">التميز</h3>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                      <i className="fas fa-handshake text-3xl text-brand-DEFAULT mb-3"></i>
                      <h3 className="font-bold text-brand-dark">الأمانة</h3>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                      <i className="fas fa-lightbulb text-3xl text-brand-orange mb-3"></i>
                      <h3 className="font-bold text-brand-dark">الإبداع</h3>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                      <i className="fas fa-users text-3xl text-green-600 mb-3"></i>
                      <h3 className="font-bold text-brand-dark">الشراكة</h3>
                  </div>
              </div>
              <a href={route("values")} className="inline-flex items-center gap-2 text-brand-DEFAULT font-bold hover:text-brand-gold transition">
                  اقرأ المزيد عن قيمنا
                  <i className="fas fa-arrow-left"></i>
              </a>
          </div>
      </section>
  </>
  
  );
}
