// Generated from resources/views/contact.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { escapeHtml } from "@/views/helpers";

/** `email` is the ?email= query value the newsletter strip passes along. */
export function Contact({ view, email = "" }: { view: View; email?: string }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(hide_newsletter)
  // @push(analytics) — moved to the page metadata/layout
  const title = "تواصل معنا - الطريق المشرق للتدريب والتطوير";
  const description = "تواصل مع الطريق المشرق للتدريب والتطوير للاستفسار عن خدماتنا واختباراتنا المهنية";
  const keywords = "تواصل معنا، الطريق المشرق، استفسارات، حجز جلسة";
  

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
                  <span className="text-brand-gold">تواصل معنا</span>
              </nav>
          </div>
          
          <div className="container mx-auto px-6 relative z-10 text-center">
              <span className="inline-block text-brand-gold font-bold tracking-widest mb-4 uppercase text-sm">
                  <i className="fas fa-envelope ml-2"></i>
                  نحن هنا لمساعدتك
              </span>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-black mb-6">
                  تواصل معنا
              </h1>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                  نسعد بتلقي استفساراتكم والرد عليها في أقرب وقت ممكن
              </p>
          </div>
      </section>
  
      
      <section className="py-20 bg-brand-bg">
          <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  
                  
                  <div className="lg:col-span-1">
                      <h2 className="text-2xl font-display font-bold text-brand-dark mb-8">معلومات التواصل</h2>
                      
                      <div className="space-y-6">
                          <div className="bg-white rounded-2xl p-6 shadow-lg flex items-start gap-4">
                              <div className="w-14 h-14 bg-brand-gold/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                  <i className="fas fa-map-marker-alt text-2xl text-brand-gold"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark mb-2">العنوان</h3>
                                  <p className="text-brand-textMuted">{setting("address","المملكة العربية السعودية")}</p>
                              </div>
                          </div>
  
                          <div className="bg-white rounded-2xl p-6 shadow-lg flex items-start gap-4">
                              <div className="w-14 h-14 bg-brand-DEFAULT/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                  <i className="fas fa-phone-alt text-2xl text-brand-DEFAULT"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark mb-2">الهاتف</h3>
                                  <a href={`tel:${setting("phone","+966543494316")}`} className="text-brand-textMuted hover:text-brand-gold transition" dir="ltr">{setting("phone","+966 54 349 4316")}</a>
                              </div>
                          </div>
  
                          <div className="bg-white rounded-2xl p-6 shadow-lg flex items-start gap-4">
                              <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                  <i className="fab fa-whatsapp text-2xl text-green-600"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark mb-2">واتساب</h3>
                                  <a href={`https://wa.me/${setting("whatsapp","966543494316")}`} target="_blank" className="text-brand-textMuted hover:text-green-600 transition" dir="ltr">{setting("phone","+966 54 349 4316")}</a>
                              </div>
                          </div>
  
                          <div className="bg-white rounded-2xl p-6 shadow-lg flex items-start gap-4">
                              <div className="w-14 h-14 bg-brand-orange/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                  <i className="fas fa-envelope text-2xl text-brand-orange"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark mb-2">البريد الإلكتروني</h3>
                                  <a href={`mailto:${setting("email","cs@thebrightbath.com")}`} className="text-brand-textMuted hover:text-brand-gold transition">{setting("email","cs@thebrightbath.com")}</a>
                              </div>
                          </div>
  
                          <div className="bg-white rounded-2xl p-6 shadow-lg flex items-start gap-4">
                              <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                  <i className="fas fa-clock text-2xl text-green-600"></i>
                              </div>
                              <div>
                                  <h3 className="font-bold text-brand-dark mb-2">ساعات العمل</h3>
                                  <p className="text-brand-textMuted">{setting("working_hours","الأحد - الخميس: 9 ص - 5 م")}</p>
                              </div>
                          </div>
                      </div>
  
                      
                      <div className="mt-8">
                          <h3 className="font-bold text-brand-dark mb-4">تابعنا على</h3>
                          <div className="flex gap-3">
                              <a href={setting("social_twitter","#")} target="_blank" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-textMuted hover:bg-brand-gold hover:text-white transition shadow-md">
                                  <i className="fab fa-twitter text-xl"></i>
                              </a>
                              <a href={setting("social_instagram","#")} target="_blank" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-textMuted hover:bg-brand-gold hover:text-white transition shadow-md">
                                  <i className="fab fa-instagram text-xl"></i>
                              </a>
                              <a href={setting("social_linkedin","#")} target="_blank" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-textMuted hover:bg-brand-gold hover:text-white transition shadow-md">
                                  <i className="fab fa-linkedin-in text-xl"></i>
                              </a>
                              <a href={`https://wa.me/${setting("whatsapp","966543494316")}`} target="_blank" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-textMuted hover:bg-green-500 hover:text-white transition shadow-md">
                                  <i className="fab fa-whatsapp text-xl"></i>
                              </a>
                          </div>
                      </div>
                  </div>
  
                  
                  <div className="lg:col-span-2">
                      <div className="bg-white rounded-2xl p-8 shadow-xl">
                          <h2 className="text-2xl font-display font-bold text-brand-dark mb-2">أرسل لنا رسالة</h2>
                          <p className="text-brand-textMuted mb-8">املأ النموذج التالي وسنتواصل معك في أقرب وقت</p>
  
                          {flash.success ? (<>
                              <div className="bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-xl mb-6 flex items-center gap-3">
                                  <i className="fas fa-check-circle text-xl"></i>
                                  <span>{flash.success}</span>
                              </div>
                          </>) : null}
  
                          <form id="whatsappContactForm" className="space-y-6" {...{"x-data": `contactForm()`}}>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                      <label htmlFor="name" className="block text-brand-dark font-medium mb-2">
                                          الاسم الكامل <span className="text-brand-red">*</span>
                                      </label>
                                      <input type="text" id="name" name="name" required className="w-full px-4 py-3 rounded-xl border border-brand-border focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="أدخل اسمك الكامل" {...{"x-model": `form.name`}} />
                                  </div>
  
                                  <div>
                                      <label htmlFor="email" className="block text-brand-dark font-medium mb-2">
                                          البريد الإلكتروني <span className="text-brand-red">*</span>
                                      </label>
                                      <input type="email" id="email" name="email" required defaultValue={email} className="w-full px-4 py-3 rounded-xl border border-brand-border focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="أدخل بريدك الإلكتروني" {...{"x-model": `form.email`}} />
                                  </div>
                              </div>
  
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                      <label htmlFor="phone" className="block text-brand-dark font-medium mb-2">
                                          رقم الهاتف
                                      </label>
                                      <input type="tel" id="phone" name="phone" className="w-full px-4 py-3 rounded-xl border border-brand-border focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" placeholder="05XXXXXXXX" dir="ltr" {...{"x-model": `form.phone`}} />
                                  </div>
  
                                  <div>
                                      <label htmlFor="subject" className="block text-brand-dark font-medium mb-2">
                                          الموضوع <span className="text-brand-red">*</span>
                                      </label>
                                      <select id="subject" name="subject" required className="w-full px-4 py-3 rounded-xl border border-brand-border focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition" {...{"x-model": `form.subject`}}>
                                          <option value="">اختر الموضوع</option>
                                          <option value="استفسار عام">استفسار عام</option>
                                          <option value="حجز جلسة إرشادية">حجز جلسة إرشادية</option>
                                          <option value="استفسار عن الاختبارات">استفسار عن الاختبارات</option>
                                          <option value="استفسار عن التدريب">استفسار عن التدريب</option>
                                          <option value="شراكة أو تعاون">شراكة أو تعاون</option>
                                          <option value="أخرى">أخرى</option>
                                      </select>
                                  </div>
                              </div>
  
                              <div>
                                  <label htmlFor="message" className="block text-brand-dark font-medium mb-2">
                                      الرسالة <span className="text-brand-red">*</span>
                                  </label>
                                  <textarea id="message" name="message" rows={5} required className="w-full px-4 py-3 rounded-xl border border-brand-border focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition resize-none" placeholder="اكتب رسالتك هنا..." {...{"x-model": `form.message`}}></textarea>
                              </div>
  
                              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                  <button type="button" className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-xl font-bold hover:from-green-600 hover:to-green-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5" {...{"x-on:click": `sendToWhatsApp()`}}>
                                      <i className="fab fa-whatsapp text-2xl"></i>
                                      <span>إرسال عبر الواتساب</span>
                                  </button>
                                  <span className="text-brand-textMuted text-sm">
                                      <i className="fas fa-shield-alt ml-1 text-green-500"></i>
                                      بياناتك محمية ولن نشاركها مع أحد
                                  </span>
                              </div>
  
                              
                              <div className="bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-xl flex items-center gap-3" {...{"x-show": `sent`, "x-transition": ``}}>
                                  <i className="fas fa-check-circle text-xl"></i>
                                  <span>تم فتح تطبيق الواتساب، يرجى إرسال الرسالة لإكمال التواصل</span>
                              </div>
                          </form>
  
                          <script dangerouslySetInnerHTML={{ __html: `
                              function contactForm() {
                                  return {
                                      form: {
                                          name: '',
                                          email: '${escapeHtml(String(email))}',
                                          phone: '',
                                          subject: '',
                                          message: ''
                                      },
                                      sent: false,
                                      sendToWhatsApp() {
                                          // Validate required fields
                                          if (!this.form.name || !this.form.email || !this.form.subject || !this.form.message) {
                                              alert('يرجى ملء جميع الحقول المطلوبة');
                                              return;
                                          }
  
                                          // Build WhatsApp message
                                          let message = \`*رسالة جديدة من موقع الطريق المشرق*\\n\\n\`;
                                          message += \`📌 *الموضوع:* \${this.form.subject}\\n\\n\`;
                                          message += \`👤 *الاسم:* \${this.form.name}\\n\`;
                                          message += \`📧 *البريد:* \${this.form.email}\\n\`;
                                          if (this.form.phone) {
                                              message += \`📱 *الهاتف:* \${this.form.phone}\\n\`;
                                          }
                                          message += \`\\n💬 *الرسالة:*\\n\${this.form.message}\`;
  
                                          // Encode and open WhatsApp
                                          const encodedMessage = encodeURIComponent(message);
                                          const whatsappUrl = \`https://wa.me/${escapeHtml(String(setting("whatsapp", "966543494316").replace(/\D/g, "")))}?text=\${encodedMessage}\`;
                                          
                                          window.open(whatsappUrl, '_blank');
                                          this.sent = true;
                                      }
                                  }
                              }
                          ` }} />
                      </div>
                  </div>
              </div>
          </div>
      </section>
  
      
      <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
              <div className="text-center mb-12">
                  <span className="text-brand-gold font-bold text-sm tracking-wider uppercase">أسئلة سريعة</span>
                  <h2 className="text-3xl font-display font-bold text-brand-dark mt-3">قبل أن تتواصل معنا</h2>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                  <div className="bg-brand-bg rounded-2xl p-6 text-center">
                      <div className="w-16 h-16 bg-brand-gold/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-question-circle text-2xl text-brand-gold"></i>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">كيف أبدأ الاختبار؟</h3>
                      <p className="text-brand-textMuted text-sm">اختر الاختبار المناسب من صفحة الاختبارات وابدأ مباشرة - بدون تسجيل!</p>
                  </div>
  
                  <div className="bg-brand-bg rounded-2xl p-6 text-center">
                      <div className="w-16 h-16 bg-brand-DEFAULT/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-clock text-2xl text-brand-DEFAULT"></i>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">كم يستغرق الرد؟</h3>
                      <p className="text-brand-textMuted text-sm">نرد على جميع الاستفسارات خلال 24-48 ساعة عمل</p>
                  </div>
  
                  <div className="bg-brand-bg rounded-2xl p-6 text-center">
                      <div className="w-16 h-16 bg-brand-orange/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-calendar-check text-2xl text-brand-orange"></i>
                      </div>
                      <h3 className="font-bold text-brand-dark mb-2">كيف أحجز جلسة؟</h3>
                      <p className="text-brand-textMuted text-sm">أرسل لنا طلبك وسنتواصل معك لتحديد الموعد المناسب</p>
                  </div>
              </div>
          </div>
      </section>
  </>
  
  );
}
