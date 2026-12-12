// Generated from resources/views/home.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AnalysisModelCard, ContentItemView } from "@/db/publicContent";
import { highlightWord, strLimit } from "@/views/helpers";


interface HomeData {
  stats: ContentItemView[];
  features: ContentItemView[];
  analysisModels: AnalysisModelCard[];
  testimonials: ContentItemView[];
}

export function Home({ view, stats, features, analysisModels, testimonials }: { view: View } & HomeData) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @push(analytics) — moved to the page metadata/layout
  // @push(schema) — moved to the page metadata/layout
  // @push(schema) — moved to the page metadata/layout
  const heroImg = setting("hero_image","https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80");
  const heroT1   = setting("hero_title_1","اكتشف ميولك المهنية");
  const goldWord = setting("hero_gold_word","ميولك المهنية");
  const heroT2   = setting("hero_title_2","وابنِ مستقبلك بثقة");
  const ratingOf = (t: ContentItemView | undefined) => Number(t?.getMeta("rating", 5));
  const ctaImg = setting("home_cta_image","https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80");
  

  return (
  <>
  <header id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
          
          <div className="absolute inset-0 z-0">
              
              <img src={storageAsset(heroImg)} alt="جلسة إرشاد مهني" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-l from-brand-dark/95 via-brand-dark/85 to-brand-dark/70"></div>
          </div>
  
          <div className="container mx-auto px-6 relative z-10 py-20">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  
                  <div className="text-white text-center lg:text-right">
                      <span className="inline-block bg-brand-gold/20 backdrop-blur-sm text-brand-gold font-bold tracking-widest mb-6 uppercase text-sm px-6 py-2 rounded-full border border-brand-gold/30">
                          {setting("hero_badge","الطريق المشرق للتدريب والتطوير")}
                      </span>
                      
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                          <span dangerouslySetInnerHTML={{ __html: highlightWord(heroT1, goldWord) }} />
                          <br />
                          {heroT2}
                      </h1>
                      <p className="text-lg md:text-xl text-gray-200 mb-10 leading-relaxed max-w-xl mx-auto lg:mx-0 lg:mr-0">
                          نقدم لك منظومة متكاملة من خدمات الإرشاد المهني، تشمل الجلسات الفردية، ورخص الإرشاد المهني، إضافة إلى الدورات وورش العمل، ومكتبة مهنية داعمة تساعدك في اختيار المسار المهني الأنسب لك
                      </p>
                      <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                          <a href={route("assessments.index")} className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-dark px-10 py-4 font-bold rounded-xl hover:bg-white transition duration-300 shadow-xl text-lg">
                              <i className="fas fa-clipboard-list"></i>
                              <span>{setting("hero_cta_primary","ابدأ الاختبار الآن")}</span>
                          </a>
                          <a href={route("register")} className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 px-10 py-4 font-bold rounded-xl hover:bg-white hover:text-brand-dark transition duration-300">
                              <i className="fas fa-user-plus"></i>
                              <span>{setting("hero_cta_secondary","سجل مجاناً")}</span>
                          </a>
                      </div>
                  </div>
                  
                  
                  
                  <div className="hidden lg:grid grid-cols-2 gap-4">
                      {stats.map((stat, i) => (<Fragment key={i}>
                      <div className={`bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 ${i % 2 === 1 ? "mt-8" : ""}`}>
                          <div className="text-4xl font-bold text-brand-gold mb-2">{stat?.title}</div>
                          <div className="text-gray-300">{stat?.subtitle}</div>
                      </div>
                      </Fragment>))}
                  </div>
              </div>
          </div>
          
          
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/50 animate-bounce">
              <i className="fas fa-chevron-down text-2xl"></i>
          </div>
      </header>
  
      
      
      <section className="py-16 bg-white relative z-20">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  {features.map((feature, index) => (<Fragment key={index}>
                  <div className="text-center group">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition duration-300" style={cssObject(`background-color: ${feature?.color ?? "#F8C524"}18`)} {...{"x-data": ``, "@mouseenter": `$el.style.backgroundColor='${feature?.color ?? "#F8C524"}'`, "@mouseleave": `$el.style.backgroundColor='${feature?.color ?? "#F8C524"}18'`}}>
                          <i className={`${feature?.icon ?? "fas fa-star"} text-2xl transition duration-300`} style={cssObject(`color:${feature?.color ?? "#F8C524"}`)} {...{"x-ref": `icon`}}></i>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-1">{feature?.title}</h3>
                      <p className="text-sm text-brand-textMuted">{feature?.body}</p>
                  </div>
                  </Fragment>))}
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  
                  <div className="relative">
                      <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl bg-white flex items-center justify-center h-[500px]">
                          <img src={site_image("site_logo", "images/bright-path-logo.png")} alt="الطريق المشرق - Bright Path" className="w-auto h-[400px] object-contain" />
                      </div>
                      <div className="absolute -bottom-6 -left-6 w-48 h-48 bg-brand-gold/20 rounded-2xl -z-10"></div>
                      <div className="absolute -top-6 -right-6 w-32 h-32 bg-brand-DEFAULT/20 rounded-full -z-10"></div>
                      
                      
                      <div className="absolute -bottom-4 -right-4 bg-white rounded-xl shadow-xl p-4 z-20">
                          <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-brand-gold rounded-full flex items-center justify-center">
                                  <i className="fas fa-star text-white"></i>
                              </div>
                              <div>
                                  <div className="font-bold text-brand-dark">+10 سنوات</div>
                                  <div className="text-sm text-brand-textMuted">من الخبرة</div>
                              </div>
                          </div>
                      </div>
                  </div>
                  
                  
                  <div>
                      <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                          من نحن
                      </span>
                      <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-6">
                          الطريق المشرق
                          <span className="text-brand-gold">للتدريب والتطوير</span>
                      </h2>
                      <p className="text-brand-textMuted leading-relaxed mb-6 text-lg">
                          نحن رواد في التدريب والتطوير المهني والإرشاد الوظيفي في المملكة العربية السعودية. نؤمن بأن كل فرد يمتلك إمكانيات فريدة تستحق الاكتشاف والتنمية.
                      </p>
                      <p className="text-brand-textMuted leading-relaxed mb-8">
                          نقدم اختبارات علمية معتمدة وبرامج تدريبية متخصصة وجلسات إرشادية فردية لمساعدتك على اكتشاف ميولك المهنية واتخاذ القرارات الصحيحة.
                      </p>
                      
                      <div className="grid grid-cols-2 gap-4 mb-8">
                          <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-brand-gold/20 flex items-center justify-center">
                                  <i className="fas fa-check text-brand-gold"></i>
                              </div>
                              <span className="text-brand-dark font-medium">اختبارات معتمدة</span>
                          </div>
                          <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-brand-gold/20 flex items-center justify-center">
                                  <i className="fas fa-check text-brand-gold"></i>
                              </div>
                              <span className="text-brand-dark font-medium">خبراء متخصصون</span>
                          </div>
                          <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-brand-gold/20 flex items-center justify-center">
                                  <i className="fas fa-check text-brand-gold"></i>
                              </div>
                              <span className="text-brand-dark font-medium">تقارير مفصلة</span>
                          </div>
                          <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-brand-gold/20 flex items-center justify-center">
                                  <i className="fas fa-check text-brand-gold"></i>
                              </div>
                              <span className="text-brand-dark font-medium">دعم متواصل</span>
                          </div>
                      </div>
                      
                      <a href={route("about")} className="inline-flex items-center gap-2 bg-brand-DEFAULT text-white px-8 py-4 rounded-xl font-bold hover:bg-brand-dark transition shadow-lg">
                          <span>اعرف المزيد عنا</span>
                          <i className="fas fa-arrow-left"></i>
                      </a>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section id="services" className="py-20 bg-white">
          <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                  <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                      خدماتنا
                  </span>
                  <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-4">ماذا نقدم لك؟</h2>
                  <p className="text-brand-textMuted max-w-2xl mx-auto">نوفر لك مجموعة متكاملة من الخدمات التي تساعدك في رحلتك المهنية</p>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  
                  <div className="group relative rounded-2xl overflow-hidden shadow-xl h-[450px]">
                      <img src="https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" alt="اختبارات الميول المهنية" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-8">
                          <div className="w-14 h-14 bg-brand-gold rounded-xl flex items-center justify-center mb-4">
                              <i className="fas fa-clipboard-list text-2xl text-brand-dark"></i>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-3">اختبارات الميول المهنية</h3>
                          <p className="text-gray-300 mb-4">اختبارات علمية معتمدة لاكتشاف ميولك وقدراتك الحقيقية</p>
                          <a href={route("assessments.index")} className="inline-flex items-center gap-2 text-brand-gold font-bold group-hover:gap-3 transition-all">
                              ابدأ الآن
                              <i className="fas fa-arrow-left"></i>
                          </a>
                      </div>
                  </div>
                  
                  
                  <div className="group relative rounded-2xl overflow-hidden shadow-xl h-[450px]">
                      <img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" alt="الإرشاد المهني" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-8">
                          <div className="w-14 h-14 bg-brand-gold rounded-xl flex items-center justify-center mb-4">
                              <i className="fas fa-user-tie text-2xl text-brand-dark"></i>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-3">الإرشاد المهني الفردي</h3>
                          <p className="text-gray-300 mb-4">جلسات إرشادية مع مستشارين متخصصين لرسم مسارك المهني</p>
                          <a href={route("contact")} className="inline-flex items-center gap-2 text-brand-gold font-bold group-hover:gap-3 transition-all">
                              احجز جلستك
                              <i className="fas fa-arrow-left"></i>
                          </a>
                      </div>
                  </div>
  
                  
                  <div className="group relative rounded-2xl overflow-hidden shadow-xl h-[450px]">
                      <img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" alt="برامج التدريب" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-8">
                          <div className="w-14 h-14 bg-brand-gold rounded-xl flex items-center justify-center mb-4">
                              <i className="fas fa-chalkboard-teacher text-2xl text-brand-dark"></i>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-3">برامج التدريب والتطوير</h3>
                          <p className="text-gray-300 mb-4">دورات وورش عمل متخصصة لتطوير مهاراتك المهنية</p>
                          <a href={route("services")} className="inline-flex items-center gap-2 text-brand-gold font-bold group-hover:gap-3 transition-all">
                              استعرض البرامج
                              <i className="fas fa-arrow-left"></i>
                          </a>
                      </div>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-6">
                  <div>
                      <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                          اختباراتنا
                      </span>
                      <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-2">اختبارات الميول المهنية</h2>
                      <p className="text-brand-textMuted">اكتشف نفسك من خلال اختباراتنا العلمية المعتمدة</p>
                  </div>
                  <a href={route("assessments.index")} className="inline-flex items-center gap-2 bg-brand-DEFAULT text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-dark transition">
                      عرض جميع الاختبارات
                      <i className="fas fa-arrow-left"></i>
                  </a>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition group">
                      <div className="relative h-48 overflow-hidden">
                          <img src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="اختبار هولاند" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                          <div className="absolute top-3 right-3 bg-brand-gold text-brand-dark text-xs px-3 py-1 rounded-full font-bold">
                              الأكثر شعبية
                          </div>
                      </div>
                      <div className="p-6">
                          <h3 className="text-lg font-bold text-brand-dark mb-2">اختبار هولاند</h3>
                          <p className="text-brand-textMuted text-sm mb-4">اكتشف ميولك المهنية وفق نظرية RIASEC</p>
                          <div className="flex items-center justify-between">
                              <span className="text-xs text-brand-textMuted">
                                  <i className="fas fa-clock ml-1"></i> 15-20 دقيقة
                              </span>
                              <a href={route("assessments.show", { slug: "holland" })} className="text-brand-gold font-bold text-sm hover:text-brand-orange">
                                  ابدأ <i className="fas fa-arrow-left mr-1"></i>
                              </a>
                          </div>
                      </div>
                  </div>
  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition group">
                      <div className="relative h-48 overflow-hidden">
                          <img src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="اختبار MBTI" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                      </div>
                      <div className="p-6">
                          <h3 className="text-lg font-bold text-brand-dark mb-2">اختبار الشخصية MBTI</h3>
                          <p className="text-brand-textMuted text-sm mb-4">تعرف على نمط شخصيتك من 16 نمط</p>
                          <div className="flex items-center justify-between">
                              <span className="text-xs text-brand-textMuted">
                                  <i className="fas fa-clock ml-1"></i> 20-25 دقيقة
                              </span>
                              <a href={route("assessments.show", { slug: "mbti" })} className="text-brand-gold font-bold text-sm hover:text-brand-orange">
                                  ابدأ <i className="fas fa-arrow-left mr-1"></i>
                              </a>
                          </div>
                      </div>
                  </div>
  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition group">
                      <div className="relative h-48 overflow-hidden">
                          <img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="الذكاءات المتعددة" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                      </div>
                      <div className="p-6">
                          <h3 className="text-lg font-bold text-brand-dark mb-2">الذكاءات المتعددة</h3>
                          <p className="text-brand-textMuted text-sm mb-4">اكتشف أنواع ذكائك وكيف تستثمرها</p>
                          <div className="flex items-center justify-between">
                              <span className="text-xs text-brand-textMuted">
                                  <i className="fas fa-clock ml-1"></i> 15-20 دقيقة
                              </span>
                              <a href={route("assessments.show", { slug: "mi" })} className="text-brand-gold font-bold text-sm hover:text-brand-orange">
                                  ابدأ <i className="fas fa-arrow-left mr-1"></i>
                              </a>
                          </div>
                      </div>
                  </div>
  
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition group">
                      <div className="relative h-48 overflow-hidden">
                          <img src="https://images.unsplash.com/photo-1560472355-536de3962603?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="القيم المهنية" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                          <div className="absolute top-3 right-3 bg-brand-DEFAULT text-white text-xs px-3 py-1 rounded-full font-bold">
                              جديد
                          </div>
                      </div>
                      <div className="p-6">
                          <h3 className="text-lg font-bold text-brand-dark mb-2">القيم المهنية</h3>
                          <p className="text-brand-textMuted text-sm mb-4">تعرف على قيمك في بيئة العمل</p>
                          <div className="flex items-center justify-between">
                              <span className="text-xs text-brand-textMuted">
                                  <i className="fas fa-clock ml-1"></i> 10-15 دقيقة
                              </span>
                              <a href={route("assessments.show", { slug: "work-values" })} className="text-brand-gold font-bold text-sm hover:text-brand-orange">
                                  ابدأ <i className="fas fa-arrow-left mr-1"></i>
                              </a>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>
  
      
      
      {analysisModels.length > 0 ? (<>
      <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-6">
                  <div>
                      <span className="inline-block bg-brand-DEFAULT/10 text-brand-DEFAULT px-4 py-2 rounded-full text-sm font-bold mb-4">
                          أدوات التحليل المهني
                      </span>
                      <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-2">نماذج التحليل الوظيفي والكفاءات</h2>
                      <p className="text-brand-textMuted">نماذج تفاعلية تساعدك في تقييم وتطوير مهاراتك المهنية</p>
                  </div>
                  <a href={route("analysis-models.index")} className="inline-flex items-center gap-2 bg-brand-DEFAULT text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-dark transition">
                      عرض جميع النماذج
                      <i className="fas fa-arrow-left"></i>
                  </a>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {analysisModels.map((model, index) => (<Fragment key={index}>
                  <a href={route("analysis-models.show", { model: model.slug })} className="group bg-brand-bg rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                      <div className="h-2" style={cssObject(`background-color: ${model?.color};`)}></div>
                      <div className="p-6">
                          <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110" style={cssObject(`background-color: ${model?.color}20;`)}>
                              <i className={`fas ${model?.icon} text-2xl`} style={cssObject(`color: ${model?.color};`)}></i>
                          </div>
                          <h3 className="text-lg font-bold text-brand-dark mb-2 group-hover:text-brand-DEFAULT transition">
                              {model?.name}
                          </h3>
                          {model?.description ? (<>
                          <p className="text-brand-textMuted text-sm mb-4 line-clamp-2">{strLimit(model?.description, 80)}</p>
                          </>) : null}
                          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                              <div className="flex items-center gap-3 text-xs text-gray-500">
                                  <span><i className="fas fa-eye ml-1"></i>{numberFormat(model?.views_count)}</span>
                                  <span><i className="fas fa-download ml-1"></i>{numberFormat(model?.downloads_count)}</span>
                              </div>
                              <span className="font-bold text-sm group-hover:gap-2 flex items-center gap-1 transition-all" style={cssObject(`color: ${model?.color};`)}>
                                  عرض <i className="fas fa-arrow-left text-xs"></i>
                              </span>
                          </div>
                      </div>
                  </a>
                  </Fragment>))}
              </div>
          </div>
      </section>
      </>) : null}
  
      
      <section className="py-20 bg-white relative overflow-hidden">
          <div className="container mx-auto px-6 relative z-10">
              <div className="text-center mb-16">
                  <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                      كيف نعمل
                  </span>
                  <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-4">رحلتك معنا</h2>
                  <p className="text-brand-textMuted max-w-2xl mx-auto">أربع خطوات بسيطة لاكتشاف مسارك المهني</p>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="text-center relative">
                      <div className="w-24 h-24 bg-brand-gold rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl relative z-10">
                          <i className="fas fa-hand-pointer text-3xl text-white"></i>
                      </div>
                      <span className="text-5xl font-bold text-brand-border">01</span>
                      <h3 className="text-lg font-bold text-brand-dark mt-2 mb-2">اختر الاختبار</h3>
                      <p className="text-brand-textMuted text-sm">اختر الاختبار المناسب من قائمتنا</p>
                  </div>
                  <div className="text-center relative">
                      <div className="w-24 h-24 bg-brand-DEFAULT rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl relative z-10">
                          <i className="fas fa-edit text-3xl text-white"></i>
                      </div>
                      <span className="text-5xl font-bold text-brand-border">02</span>
                      <h3 className="text-lg font-bold text-brand-dark mt-2 mb-2">أجب على الأسئلة</h3>
                      <p className="text-brand-textMuted text-sm">أجب بصدق للحصول على نتائج دقيقة</p>
                  </div>
                  <div className="text-center relative">
                      <div className="w-24 h-24 bg-brand-orange rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl relative z-10">
                          <i className="fas fa-chart-pie text-3xl text-white"></i>
                      </div>
                      <span className="text-5xl font-bold text-brand-border">03</span>
                      <h3 className="text-lg font-bold text-brand-dark mt-2 mb-2">احصل على النتائج</h3>
                      <p className="text-brand-textMuted text-sm">تحليل فوري ومفصل لميولك</p>
                  </div>
                  <div className="text-center">
                      <div className="w-24 h-24 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                          <i className="fas fa-rocket text-3xl text-white"></i>
                      </div>
                      <span className="text-5xl font-bold text-brand-border">04</span>
                      <h3 className="text-lg font-bold text-brand-dark mt-2 mb-2">ابدأ رحلتك</h3>
                      <p className="text-brand-textMuted text-sm">اتخذ قراراتك المهنية بثقة</p>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                  <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                      آراء عملائنا
                  </span>
                  <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-4">ماذا يقولون عنا؟</h2>
              </div>
  
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {testimonials.map((t, index) => (<Fragment key={index}>
                  <div className="bg-white rounded-2xl p-8 shadow-lg relative">
                      <div className="absolute -top-4 right-8 text-6xl text-brand-gold/20 font-serif">"</div>
                      <div className="flex items-center gap-4 mb-6">
                          <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold" style={cssObject(`background-color: ${t?.color ?? "#1F3A63"}`)}>
                              {t?.getMeta("avatar_letter","؟")}
                          </div>
                          <div>
                              <h4 className="font-bold text-brand-dark">{t?.title}</h4>
                              <p className="text-sm text-brand-textMuted">{t?.subtitle}</p>
                          </div>
                      </div>
                      <p className="text-brand-textMuted leading-relaxed">"{t?.body}"</p>
                      <div className="flex gap-1 mt-4 text-brand-gold">
                          
                          {Array.from({ length: 5 - 1 + 1 }, (_, i) => i + 1).map((s) => (<Fragment key={s}>
                              {s <= Math.floor(ratingOf(t)) ? (<>
                                  <i className="fas fa-star"></i>
                              </>) : s - 0.5 <= ratingOf(t) ? (<>
                                  <i className="fas fa-star-half-alt"></i>
                              </>) : (<>
                                  <i className="far fa-star"></i>
                              </>)}
                          </Fragment>))}
                      </div>
                  </div>
                  </Fragment>))}
              </div>
          </div>
      </section>
  
      
      <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0">
              
              <img src={storageAsset(ctaImg)} alt="مكتب احترافي" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-brand-dark/90"></div>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <h2 className="text-3xl lg:text-5xl font-display font-bold text-white mb-6">
                  {setting("home_cta_title","هل أنت مستعد لاكتشاف ميولك المهنية؟")}
              </h2>
              <p className="text-gray-300 mb-10 max-w-2xl mx-auto text-lg">
                  ابدأ رحلتك الآن مع اختباراتنا المعتمدة واحصل على تقرير مفصل يساعدك في اتخاذ القرار الصحيح
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a href={route("assessments.index")} className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-dark px-10 py-4 font-bold rounded-xl hover:bg-white transition duration-300 shadow-xl text-lg">
                      <i className="fas fa-rocket"></i>
                      <span>ابدأ الاختبار مجاناً</span>
                  </a>
                  <a href={route("register")} className="inline-flex items-center justify-center gap-2 bg-transparent border-2 border-white text-white px-10 py-4 font-bold rounded-xl hover:bg-white hover:text-brand-dark transition duration-300">
                      <i className="fas fa-user-plus"></i>
                      <span>سجل حساب جديد</span>
                  </a>
              </div>
          </div>
      </section>
  </>
  
  );
}
