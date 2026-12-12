// Generated from resources/views/pages/about.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ContentItemView } from "@/db/publicContent";

export function About({ view, teamItems }: { view: View; teamItems: ContentItemView[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const title = "من نحن - الطريق المشرق للتدريب والتطوير";
  const description = "تعرف على الطريق المشرق للتدريب والتطوير - رواد في الإرشاد المهني واختبارات الميول المهنية";
  const vImg = setting("vision_image","https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80");
  

  return (
  <>
  <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0">
              <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" alt="فريق العمل" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-brand-dark/80"></div>
          </div>
          
          
          <div className="container mx-auto px-6 relative z-10 mb-8">
              <nav className="text-sm text-gray-300">
                  <a href={route("home")} className="hover:text-brand-gold transition">الرئيسية</a>
                  <span className="mx-2">/</span>
                  <span className="text-brand-gold">من نحن</span>
              </nav>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                  عن الطريق المشرق
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                  رحلة التميز في التدريب والتطوير المهني والإرشاد الوظيفي
              </p>
          </div>
      </section>
  
      
      <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  
                  <div className="relative">
                      <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl">
                          <img src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="جلسة إرشادية" className="w-full h-[500px] object-cover" />
                      </div>
                      <div className="absolute -bottom-6 -left-6 w-48 h-48 bg-brand-gold/20 rounded-2xl -z-10"></div>
                      <div className="absolute -top-6 -right-6 w-32 h-32 bg-brand-DEFAULT/20 rounded-full -z-10"></div>
                      
                      
                      <div className="absolute -bottom-8 -right-8 bg-white rounded-2xl shadow-2xl p-6 z-20">
                          <div className="text-center">
                              <div className="text-4xl font-bold text-brand-gold mb-1">+5000</div>
                              <div className="text-brand-textMuted">مستفيد</div>
                          </div>
                      </div>
                  </div>
                  
                  
                  <div>
                      <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                          قصتنا
                      </span>
                      <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-6">من نحن؟</h2>
                      <p className="text-brand-textMuted leading-relaxed mb-6 text-lg">
                          {setting("about_story_p1","الطريق المشرق للتدريب والتطوير - رواد في مجال التدريب والتطوير المهني والإرشاد الوظيفي.")}
                      </p>
                      <p className="text-brand-textMuted leading-relaxed mb-6">
                          {setting("about_story_p2","تأسسنا بهدف مساعدة الأفراد على اكتشاف ميولهم وقدراتهم.")}
                      </p>
                      <p className="text-brand-textMuted leading-relaxed mb-8">
                          {setting("about_story_p3","نقدم مجموعة متكاملة من الخدمات تشمل اختبارات الميول المهنية والإرشاد المهني.")}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-6">
                          <div className="bg-brand-bg rounded-xl p-6 text-center">
                              <div className="text-3xl font-bold text-brand-gold mb-2">+10</div>
                              <div className="text-brand-textMuted">سنوات خبرة</div>
                          </div>
                          <div className="bg-brand-bg rounded-xl p-6 text-center">
                              <div className="text-3xl font-bold text-brand-DEFAULT mb-2">5</div>
                              <div className="text-brand-textMuted">اختبارات معتمدة</div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  <div className="relative rounded-2xl overflow-hidden h-[400px] group">
                      
                      <img src={storageAsset(vImg)} alt="الرؤية" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/60 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-8">
                          <div className="w-16 h-16 bg-brand-gold rounded-xl flex items-center justify-center mb-4">
                              <i className="fas fa-eye text-2xl text-brand-dark"></i>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-3">رؤيتنا</h3>
                          <p className="text-gray-300">{setting("vision_text","أن تكون الطريق المشرق مرجعًا مميزًا في التدريب والتطوير.")}</p>
                      </div>
                  </div>
  
                  
                  <div className="relative rounded-2xl overflow-hidden h-[400px] group">
                      <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="الرسالة" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-DEFAULT via-brand-DEFAULT/60 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-8">
                          <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mb-4">
                              <i className="fas fa-bullseye text-2xl text-brand-DEFAULT"></i>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-3">رسالتنا</h3>
                          <p className="text-gray-200">
                              نسعى لتمكين الأفراد والمؤسسات من خلال تقديم برامج تدريبية متخصصة، وجلسات إرشاد مهني احترافية، وتأهيل مهني معتمد دوليًا، وذلك عبر منهجيات تعليمية حديثة، ومدربين مؤهلين، وحلول تدريبية مبتكرة تعزز التطور المهني وتلائم متطلبات سوق العمل المتجددة.
                          </p>
                      </div>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                  <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                      قيمنا
                  </span>
                  <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-4">ما يميزنا</h2>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  <div className="text-center group">
                      <div className="relative mb-6">
                          <img src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200&q=80" alt="التميز" className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition duration-300" />
                          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-brand-gold rounded-xl flex items-center justify-center shadow-lg">
                              <i className="fas fa-award text-2xl text-brand-dark"></i>
                          </div>
                      </div>
                      <h3 className="text-lg font-bold text-brand-dark mt-6 mb-2">التميز</h3>
                      <p className="text-brand-textMuted text-sm">نسعى دائماً لتقديم أفضل الخدمات</p>
                  </div>
  
                  <div className="text-center group">
                      <div className="relative mb-6">
                          <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200&q=80" alt="الأمانة" className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition duration-300" />
                          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-brand-DEFAULT rounded-xl flex items-center justify-center shadow-lg">
                              <i className="fas fa-handshake text-2xl text-white"></i>
                          </div>
                      </div>
                      <h3 className="text-lg font-bold text-brand-dark mt-6 mb-2">الأمانة</h3>
                      <p className="text-brand-textMuted text-sm">نتعامل بشفافية ومصداقية</p>
                  </div>
  
                  <div className="text-center group">
                      <div className="relative mb-6">
                          <img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200&q=80" alt="الإبداع" className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition duration-300" />
                          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-brand-orange rounded-xl flex items-center justify-center shadow-lg">
                              <i className="fas fa-lightbulb text-2xl text-white"></i>
                          </div>
                      </div>
                      <h3 className="text-lg font-bold text-brand-dark mt-6 mb-2">الإبداع</h3>
                      <p className="text-brand-textMuted text-sm">نبتكر حلولاً متميزة</p>
                  </div>
  
                  <div className="text-center group">
                      <div className="relative mb-6">
                          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200&q=80" alt="الشراكة" className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition duration-300" />
                          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-green-500 rounded-xl flex items-center justify-center shadow-lg">
                              <i className="fas fa-users text-2xl text-white"></i>
                          </div>
                      </div>
                      <h3 className="text-lg font-bold text-brand-dark mt-6 mb-2">الشراكة</h3>
                      <p className="text-brand-textMuted text-sm">نبني علاقات حقيقية مع عملائنا</p>
                  </div>
              </div>
          </div>
      </section>
  
      
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                  <span className="inline-block bg-brand-gold/20 text-brand-gold px-4 py-2 rounded-full text-sm font-bold mb-4">
                      فريقنا
                  </span>
                  <h2 className="text-3xl lg:text-4xl font-display font-bold text-brand-dark mb-4">نخبة من الخبراء</h2>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                  {teamItems.length > 0 ? teamItems.map((member, index) => (<Fragment key={index}>
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg group">
                      <div className="relative h-64 overflow-hidden">
                          {member?.image ? (<>
                              <img src={member?.image_url} alt={member?.title ?? undefined} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                          </>) : (<>
                              <div className="w-full h-full bg-brand-gold/10 flex items-center justify-center">
                                  <i className="fas fa-user text-5xl text-brand-gold/40"></i>
                              </div>
                          </>)}
                      </div>
                      <div className="p-6 text-center">
                          <h3 className="text-lg font-bold text-brand-dark mb-1">{member?.title}</h3>
                          <p className="text-brand-textMuted text-sm">{member?.body}</p>
                      </div>
                  </div>
                  </Fragment>)) : (<>
                  
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg group">
                      <div className="relative h-64 overflow-hidden">
                          <img src="https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=400" alt="مستشار مهني" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                      </div>
                      <div className="p-6 text-center">
                          <h3 className="text-lg font-bold text-brand-dark mb-1">مستشارو الإرشاد المهني</h3>
                          <p className="text-brand-textMuted text-sm">متخصصون في توجيه الأفراد نحو المسار المهني الأمثل</p>
                      </div>
                  </div>
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg group">
                      <div className="relative h-64 overflow-hidden">
                          <img src="https://images.pexels.com/photos/7504837/pexels-photo-7504837.jpeg?auto=compress&cs=tinysrgb&w=400" alt="مدرب معتمد" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                      </div>
                      <div className="p-6 text-center">
                          <h3 className="text-lg font-bold text-brand-dark mb-1">المدربون المعتمدون</h3>
                          <p className="text-brand-textMuted text-sm">خبراء في تقديم البرامج التدريبية المتخصصة</p>
                      </div>
                  </div>
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg group">
                      <div className="relative h-64 overflow-hidden">
                          <img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="خبير قياس" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                      </div>
                      <div className="p-6 text-center">
                          <h3 className="text-lg font-bold text-brand-dark mb-1">خبراء القياس النفسي</h3>
                          <p className="text-brand-textMuted text-sm">متخصصون في تطبيق وتحليل الاختبارات النفسية</p>
                      </div>
                  </div>
                  </>)}
              </div>
          </div>
      </section>
  
      
      <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0">
              <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-brand-dark/85"></div>
          </div>
          <div className="container mx-auto px-6 relative z-10 text-center">
              <h2 className="text-3xl lg:text-4xl font-display font-bold text-white mb-6">هل ترغب في معرفة المزيد؟</h2>
              <p className="text-gray-300 mb-10 max-w-2xl mx-auto text-lg">
                  تواصل معنا للاستفسار عن خدماتنا أو لحجز جلسة استشارية
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a href={route("contact")} className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-dark px-10 py-4 font-bold rounded-xl hover:bg-white transition shadow-xl">
                      <i className="fas fa-envelope"></i>
                      <span>تواصل معنا</span>
                  </a>
                  <a href={route("services")} className="inline-flex items-center justify-center gap-2 bg-transparent border-2 border-white text-white px-10 py-4 font-bold rounded-xl hover:bg-white hover:text-brand-dark transition">
                      <i className="fas fa-cogs"></i>
                      <span>استعرض خدماتنا</span>
                  </a>
              </div>
          </div>
      </section>
  </>
  
  );
}
