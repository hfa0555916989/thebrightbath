// Rewritten by hand from resources/views/admin/site-settings/index.blade.php (the generator left its loops unconverted).
import type { ReactNode } from "react";
import type { View } from "@/views/context";

const INPUT = "w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20";
const SMALL = "w-full px-3 py-2 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20 text-sm";
const CARD = "bg-white rounded-xl p-6 shadow-sm border border-brand-border";
const SAVE = "inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-6 py-3 rounded-lg font-bold hover:bg-brand-goldDeep transition";

const TABS: [string, string, string][] = [
  ["visual", "fas fa-palette", "الهوية البصرية"],
  ["contact", "fas fa-phone-alt", "معلومات التواصل"],
  ["social", "fab fa-instagram", "السوشيال ميديا"],
  ["seo", "fas fa-search", "SEO والتحليلات"],
  ["footer", "fas fa-grip-lines", "الفوتر والنشرة"],
  ["hero", "fas fa-home", "Hero الرئيسية"],
  ["about", "fas fa-info-circle", 'صفحة "من نحن"'],
  ["vision", "fas fa-eye", "الرؤية والرسالة"],
  ["contact_page", "fas fa-envelope", "صفحة التواصل"],
];

const COLORS: [string, string][] = [
  ["color_primary", "اللون الأساسي (أزرق داكن)"],
  ["color_gold", "اللون الذهبي"],
  ["color_gold_deep", "الذهبي الداكن (hover)"],
  ["color_gold_light", "الذهبي الفاتح"],
  ["color_orange", "اللون البرتقالي"],
  ["color_dark", "اللون الداكن (navbar/footer)"],
  ["color_bg", "لون الخلفية العامة"],
  ["color_text", "لون النص الرئيسي"],
  ["color_text_muted", "لون النص الثانوي"],
  ["color_border", "لون الحدود"],
];

const CONTACT: [string, string, string, string][] = [
  ["phone", "رقم الهاتف", "text", "+966 54 349 4316"],
  ["whatsapp", "رقم الواتساب (بدون +)", "text", "966543494316"],
  ["email", "البريد الإلكتروني", "email", "cs@thebrightbath.com"],
  ["address", "العنوان", "text", "المملكة العربية السعودية"],
  ["working_hours", "ساعات العمل", "text", "الأحد - الخميس: 9 ص - 5 م"],
];

const SOCIAL: [string, string, string, string][] = [
  ["social_twitter", "fab fa-twitter", "رابط تويتر / X", "https://twitter.com/..."],
  ["social_instagram", "fab fa-instagram", "رابط إنستقرام", "https://instagram.com/..."],
  ["social_linkedin", "fab fa-linkedin-in", "رابط لينكدإن", "https://linkedin.com/..."],
];

export function AdminSiteSettings({ view }: { view: View }) {
  const { route, flash, settings } = view;
  const s = (key: string, fallback = ""): string => settings[key] ?? fallback;

  const Form = ({ name, files, children }: { name: "visual" | "contact" | "social" | "seo" | "footer" | "hero" | "about" | "vision" | "contact-page"; files?: boolean; children: ReactNode }) => (
    <form method="POST" action={route(`admin.site-settings.${name}` as const)} {...(files ? { encType: "multipart/form-data" } : {})}>
      <input type="hidden" name="_method" value="PUT" />
      {children}
    </form>
  );
  const Pane = ({ id, children }: { id: string; children: ReactNode }) => (
    <div style={{ display: "none" }} {...{ "x-show": `tab === '${id}'`, "x-cloak": "" }}>
      {children}
    </div>
  );
  const Submit = ({ label }: { label: string }) => (
    <div className="flex justify-end">
      <button type="submit" className={SAVE}>
        <i className="fas fa-save"></i> {label}
      </button>
    </div>
  );
  const Title = ({ icon, children }: { icon: string; children: ReactNode }) => (
    <h3 className="text-lg font-bold text-brand-dark flex items-center gap-2">
      <i className={`${icon} text-brand-gold`}></i> {children}
    </h3>
  );
  const Text = ({ name, label, hint, ltr, placeholder, type = "text", small }: { name: string; label: string; hint?: string; ltr?: boolean; placeholder?: string; type?: string; small?: boolean }) => (
    <div>
      <label className={`block text-sm font-medium text-brand-dark ${small ? "mb-1" : "mb-2"}`}>{label}</label>
      <input type={type} name={name} defaultValue={s(name)} placeholder={placeholder} className={small ? SMALL : INPUT} {...(ltr ? { dir: "ltr" } : {})} />
      {hint ? <p className="text-xs text-brand-textMuted mt-1">{hint}</p> : null}
    </div>
  );
  const Area = ({ name, label, rows, hint, small }: { name: string; label: string; rows: number; hint?: string; small?: boolean }) => (
    <div>
      <label className={`block text-sm font-medium text-brand-dark ${small ? "mb-1" : "mb-2"}`}>{label}</label>
      <textarea name={name} rows={rows} defaultValue={s(name)} className={`${small ? SMALL : INPUT} resize-none`} />
      {hint ? <p className="text-xs text-brand-textMuted mt-1">{hint}</p> : null}
    </div>
  );
  /** the image under its file input: Alpine swaps in the chosen file, else the saved value */
  const Preview = ({ name, label, box = "w-48 h-28 bg-gray-100 rounded-xl overflow-hidden border-2 border-dashed border-brand-border flex-shrink-0", children }: { name: string; label: string; box?: string; children?: ReactNode }) => {
    const saved = s(name);
    return (
      <div {...{ "x-data": "{ preview: '' }" }}>
        <label className="block text-sm font-medium text-brand-dark mb-2">{label}</label>
        <div className="flex items-start gap-4">
          <div className={box}>
            <img src={saved ? view.storageAsset(saved) : undefined} className="w-full h-full object-cover" style={saved ? undefined : { display: "none" }} {...{ ":src": `preview || ${JSON.stringify(view.storageAsset(saved))}`, "x-show": `preview || ${JSON.stringify(saved)}` }} />
            {children}
          </div>
          <div className="flex-1">
            <input type="file" name={name} accept="image/*" {...{ "x-on:change": "preview = URL.createObjectURL($event.target.files[0])" }} className="w-full px-4 py-3 border border-brand-border rounded-lg" />
            {name === "hero_image" || name === "home_cta_image" ? (
              <>
                <p className="text-xs text-brand-textMuted mt-2">أو أدخل رابط URL مباشرة:</p>
                <input type="url" name={`${name}_url`} defaultValue={saved.startsWith("http") ? saved : ""} placeholder="https://..." dir="ltr" className="w-full px-4 py-2 border border-brand-border rounded-lg text-sm mt-1" />
              </>
            ) : null}
          </div>
        </div>
      </div>
    );
  };
  const Side = ({ name, label }: { name: string; label: string }) => (
    <div {...{ "x-data": "{ preview: '' }" }}>
      <label className="block text-sm font-medium text-brand-dark mb-1">{label}</label>
      <div className="w-full h-24 bg-gray-100 rounded-lg overflow-hidden mb-2">
        <img src={view.storageAsset(s(name))} className="w-full h-full object-cover" {...{ ":src": `preview || ${JSON.stringify(view.storageAsset(s(name)))}` }} />
      </div>
      <input type="file" name={name} accept="image/*" {...{ "x-on:change": "preview = URL.createObjectURL($event.target.files[0])" }} className="w-full px-3 py-2 border border-brand-border rounded-lg text-sm" />
    </div>
  );

  return (
    <>
      <div className="space-y-6" {...{ "x-data": "{ tab: 'visual' }" }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-brand-dark">إعدادات الموقع</h2>
            <p className="text-brand-textMuted mt-1">تحكم في تصميم ومحتوى الموقع بالكامل</p>
          </div>
          <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
            <i className="fas fa-cog text-brand-goldDeep text-xl"></i>
          </div>
        </div>

        {flash.success ? (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2">
            <i className="fas fa-check-circle"></i> {flash.success}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 border-b border-brand-border pb-0">
          {TABS.map(([id, icon, label]) => (
            <button key={id} type="button" className="flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition whitespace-nowrap -mb-px" {...{ "x-on:click": `tab = '${id}'`, ":class": `tab === '${id}' ? 'border-brand-gold text-brand-gold bg-brand-gold/5' : 'border-transparent text-gray-500 hover:text-brand-dark hover:border-gray-300'` }}>
              <i className={icon}></i> {label}
            </button>
          ))}
        </div>

        <Pane id="visual">
          <Form name="visual">
            <div className={`${CARD} space-y-6`}>
              <Title icon="fas fa-palette">الألوان الرئيسية</Title>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {COLORS.map(([key, label]) => (
                  <div key={key} {...{ "x-data": `{ c: ${JSON.stringify(s(key, "#000000"))} }` }}>
                    <label className="block text-sm font-medium text-brand-dark mb-2">{label}</label>
                    <div className="flex items-center gap-3">
                      <input type="color" name={key} defaultValue={s(key, "#000000")} {...{ "x-model": "c" }} className="w-12 h-10 rounded-lg border border-brand-border cursor-pointer" />
                      <input type="text" defaultValue={s(key, "#000000")} readOnly {...{ "x-model": "c" }} className="flex-1 px-3 py-2 border border-brand-border rounded-lg text-sm font-mono bg-gray-50" />
                      <div className="w-10 h-10 rounded-lg border border-brand-border" style={{ background: s(key, "#000000") }} {...{ ":style": "`background:${c}`" }}></div>
                    </div>
                  </div>
                ))}
              </div>
              <hr className="border-brand-border" />
              <Title icon="fas fa-font">الخطوط</Title>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-brand-dark mb-2">الخط الرئيسي</label>
                  <input type="text" name="font_primary" defaultValue={s("font_primary", "Tajawal")} className={INPUT} />
                  <p className="text-xs text-brand-textMuted mt-1">اسم خط Google Fonts</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-dark mb-2">خط العناوين</label>
                  <input type="text" name="font_display" defaultValue={s("font_display", "Noto Kufi Arabic")} className={INPUT} />
                </div>
              </div>
              <Submit label="حفظ الهوية البصرية" />
            </div>
          </Form>
        </Pane>

        <Pane id="contact">
          <Form name="contact">
            <div className={`${CARD} space-y-4`}>
              <Title icon="fas fa-phone-alt">معلومات التواصل</Title>
              <p className="text-sm text-brand-textMuted bg-blue-50 border border-blue-200 rounded-lg p-3">
                <i className="fas fa-info-circle text-blue-500 ml-1"></i>
                هذه المعلومات تظهر في الفوتر، صفحة التواصل، وأزرار الواتساب العائمة في جميع الصفحات.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CONTACT.map(([key, label, type, placeholder]) => (
                  <Text key={key} name={key} label={label} type={type} placeholder={placeholder} />
                ))}
              </div>
              <Text name="whatsapp_message" label="رسالة الواتساب الافتراضية" hint="الرسالة التي تُرسل تلقائياً عند الضغط على زر الواتساب" />
              <Submit label="حفظ معلومات التواصل" />
            </div>
          </Form>
        </Pane>

        <Pane id="social">
          <Form name="social">
            <div className={`${CARD} space-y-4`}>
              <Title icon="fab fa-instagram">روابط السوشيال ميديا</Title>
              <div className="space-y-4">
                {SOCIAL.map(([key, icon, label, placeholder]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-brand-dark mb-2">
                      <i className={`${icon} ml-1`}></i> {label}
                    </label>
                    <input type="url" name={key} defaultValue={s(key)} placeholder={placeholder} className={INPUT} dir="ltr" />
                  </div>
                ))}
              </div>
              <Submit label="حفظ روابط السوشيال" />
            </div>
          </Form>
        </Pane>

        <Pane id="seo">
          <Form name="seo">
            <div className={`${CARD} space-y-4`}>
              <Title icon="fas fa-search">SEO والتحليلات</Title>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Text name="site_name" label="اسم الموقع" hint="يظهر في تبويب المتصفح وبطاقات المشاركة" />
                <Text name="site_tagline" label="الشعار النصي" />
              </div>
              <Text name="ga_id" label="معرّف Google Analytics (GA4)" placeholder="G-XXXXXXXXXX" ltr />
              <Area name="og_description" label="وصف الموقع العام (OG Description)" rows={3} hint="يظهر عند مشاركة رابط الموقع على السوشيال ميديا" />
              <Submit label="حفظ إعدادات SEO" />
            </div>
          </Form>
        </Pane>

        <Pane id="footer">
          <Form name="footer">
            <div className={`${CARD} space-y-4`}>
              <Title icon="fas fa-grip-lines">الفوتر والنشرة البريدية</Title>
              <Area name="footer_description" label="وصف الفوتر" rows={2} />
              <Text name="copyright_text" label="نص حقوق النشر" hint="السنة تُضاف تلقائياً" />
              <hr className="border-brand-border" />
              <h4 className="font-bold text-brand-dark">النشرة البريدية</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Text name="newsletter_title" label="عنوان قسم النشرة" />
                <Text name="newsletter_subtitle" label="وصف النشرة" />
              </div>
              <Submit label="حفظ إعدادات الفوتر" />
            </div>
          </Form>
        </Pane>

        <Pane id="hero">
          <Form name="hero" files>
            <div className={`${CARD} space-y-6`}>
              <Title icon="fas fa-home">قسم Hero - الصفحة الرئيسية</Title>
              <Preview name="hero_image" label="صورة الخلفية">
                <div className="w-full h-full flex items-center justify-center" style={s("hero_image") ? { display: "none" } : undefined} {...{ "x-show": "!preview && !" + JSON.stringify(s("hero_image")) }}>
                  <i className="fas fa-image text-4xl text-gray-300"></i>
                </div>
              </Preview>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Text name="hero_badge" label="نص الشارة (Badge)" />
                <Text name="hero_gold_word" label="الكلمة الذهبية المميزة" hint="يجب أن تكون جزءاً من السطر الأول" />
                <Text name="hero_title_1" label="العنوان - السطر الأول" />
                <Text name="hero_title_2" label="العنوان - السطر الثاني" />
                <Text name="hero_cta_primary" label="نص الزر الرئيسي" />
                <Text name="hero_cta_secondary" label="نص الزر الثانوي" />
              </div>
              <hr className="border-brand-border" />
              <h4 className="font-bold text-brand-dark">قسم CTA (أسفل الصفحة الرئيسية)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Text name="home_cta_title" label="عنوان قسم CTA" />
              </div>
              <hr className="border-brand-border" />
              <h4 className="font-bold text-brand-dark">قسم &quot;من نحن&quot; في الرئيسية</h4>
              <Text name="home_about_title" label="العنوان" />
              <Area name="home_about_body" label="النص" rows={3} />
              <Submit label="حفظ إعدادات Hero" />
            </div>
          </Form>
        </Pane>

        <Pane id="about">
          <Form name="about" files>
            <div className={`${CARD} space-y-4`}>
              <Title icon="fas fa-info-circle">صفحة &quot;من نحن&quot;</Title>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Text name="about_hero_title" label="العنوان الرئيسي" />
                <Text name="about_hero_subtitle" label="العنوان الفرعي" />
              </div>
              <Preview name="about_hero_image" label={'صورة خلفية "من نحن"'} />
              <Preview name="about_story_image" label="صورة قسم القصة" />
              <h4 className="font-bold text-brand-dark">قصة الشركة (3 فقرات)</h4>
              {[1, 2, 3].map((i) => (
                <Area key={i} name={`about_story_p${i}`} label={`الفقرة ${i}`} rows={3} />
              ))}
              <Submit label={'حفظ صفحة "من نحن"'} />
            </div>
          </Form>
        </Pane>

        <Pane id="vision">
          <Form name="vision" files>
            <div className={`${CARD} space-y-4`}>
              <Title icon="fas fa-eye">الرؤية والرسالة</Title>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3 p-4 bg-brand-gold/5 rounded-xl border border-brand-gold/20">
                  <h4 className="font-bold text-brand-goldDeep flex items-center gap-2">
                    <i className="fas fa-eye"></i> الرؤية
                  </h4>
                  <Side name="vision_image" label="صورة الرؤية" />
                  <Text name="vision_title" label="عنوان الرؤية" small />
                  <Area name="vision_text" label="نص الرؤية" rows={5} small />
                </div>
                <div className="space-y-3 p-4 bg-brand-DEFAULT/5 rounded-xl border border-brand-DEFAULT/20">
                  <h4 className="font-bold text-brand-DEFAULT flex items-center gap-2">
                    <i className="fas fa-bullseye"></i> الرسالة
                  </h4>
                  <Side name="mission_image" label="صورة الرسالة" />
                  <Text name="mission_title" label="عنوان الرسالة" small />
                  <Area name="mission_text" label="نص الرسالة" rows={5} small />
                </div>
              </div>
              <h4 className="font-bold text-brand-dark">نقاط الرسالة الأربع</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Text key={i} name={`mission_bullet${i}`} label={`النقطة ${i}`} small />
                ))}
              </div>
              <Submit label="حفظ الرؤية والرسالة" />
            </div>
          </Form>
        </Pane>

        <Pane id="contact_page">
          <Form name="contact-page">
            <div className={`${CARD} space-y-4`}>
              <Title icon="fas fa-envelope">صفحة التواصل</Title>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Text name="contact_hero_title" label="عنوان الصفحة" />
                <Text name="contact_hero_subtitle" label="العنوان الفرعي" />
              </div>
              <h4 className="font-bold text-brand-dark">الأسئلة السريعة (3 بطاقات)</h4>
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-xl space-y-2">
                  <Text name={`contact_faq${i}_q`} label={`السؤال ${i}`} small />
                  <Area name={`contact_faq${i}_a`} label={`الجواب ${i}`} rows={2} small />
                </div>
              ))}
              <Submit label="حفظ صفحة التواصل" />
            </div>
          </Form>
        </Pane>
      </div>
    </>
  );
}
