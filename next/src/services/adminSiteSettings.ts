import { setSettings } from "@/db/siteSettings";
import { getSetting } from "@/db/siteSettings";
import type { Flash } from "@/views/flash";
import type { Ctx } from "./context";
import { deleteUpload, extensionOf, storeUpload, type UploadedFile } from "./uploads";

export type Form = Record<string, string | undefined>;

interface Section {
  keys: string[];
  success: string;
  /** image settings saved from an uploaded file (hero's two also from a `<key>_url` field) */
  images?: string[];
  urls?: string[];
}

/** SiteSettingsController: the form fields each tab saves, and the message it answers with. */
export const SECTIONS: Record<string, Section> = {
  visual: {
    keys: ["color_primary", "color_gold", "color_gold_deep", "color_gold_light", "color_orange", "color_dark", "color_bg", "color_text", "color_text_muted", "color_border", "font_primary", "font_display"],
    success: "تم حفظ إعدادات الهوية البصرية بنجاح.",
  },
  contact: { keys: ["phone", "whatsapp", "whatsapp_message", "email", "address", "working_hours"], success: "تم حفظ معلومات التواصل بنجاح." },
  social: { keys: ["social_twitter", "social_instagram", "social_linkedin"], success: "تم حفظ روابط السوشيال ميديا بنجاح." },
  seo: { keys: ["site_name", "site_tagline", "ga_id", "og_description"], success: "تم حفظ إعدادات SEO بنجاح." },
  footer: { keys: ["footer_description", "copyright_text", "newsletter_title", "newsletter_subtitle"], success: "تم حفظ إعدادات الفوتر بنجاح." },
  hero: {
    keys: ["hero_badge", "hero_title_1", "hero_gold_word", "hero_title_2", "hero_cta_primary", "hero_cta_secondary", "home_cta_title", "home_about_title", "home_about_body"],
    images: ["hero_image", "home_cta_image"],
    urls: ["hero_image", "home_cta_image"],
    success: "تم حفظ إعدادات Hero بنجاح.",
  },
  about: {
    keys: ["about_hero_title", "about_hero_subtitle", "about_story_p1", "about_story_p2", "about_story_p3"],
    images: ["about_hero_image", "about_story_image"],
    success: 'تم حفظ إعدادات صفحة "من نحن" بنجاح.',
  },
  vision: {
    keys: ["vision_title", "vision_text", "mission_title", "mission_text", "mission_bullet1", "mission_bullet2", "mission_bullet3", "mission_bullet4"],
    images: ["vision_image", "mission_image"],
    success: "تم حفظ الرؤية والرسالة بنجاح.",
  },
  "contact-page": {
    keys: ["contact_hero_title", "contact_hero_subtitle", "contact_faq1_q", "contact_faq1_a", "contact_faq2_q", "contact_faq2_a", "contact_faq3_q", "contact_faq3_a"],
    success: "تم حفظ إعدادات صفحة التواصل بنجاح.",
  },
};

/** Trimmed, and a blank value becomes null (Laravel's TrimStrings + ConvertEmptyStringsToNull) */
const clean = (value: string | undefined): string | null => {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
};

/** PUT {admin}/site-settings/{section}: only the keys the form sent are written */
export async function saveSiteSettings(ctx: Ctx, section: string, form: Form, files: Record<string, UploadedFile | null>): Promise<Flash | null> {
  const spec = SECTIONS[section];
  if (!spec) return null;

  const values: Record<string, string | null> = {};
  for (const key of spec.keys) if (form[key] !== undefined) values[key] = clean(form[key]);
  await setSettings(ctx.db, values);

  const images: Record<string, string> = {};
  for (const key of spec.images ?? []) {
    const file = files[key];
    const url = (spec.urls ?? []).includes(key) ? clean(form[`${key}_url`]) : null;
    if (file) images[key] = await storeUpload(ctx, file, "site");
    else if (url) images[key] = url;
  }
  if (Object.keys(images).length) await setSettings(ctx.db, images);
  return { success: spec.success };
}

/** LogoController: form field → setting, with the accepted types and the size cap in KB */
export const LOGO_FIELDS: Record<string, { setting: string; extensions: string[]; maxKb: number; label: string }> = {
  logo: { setting: "site_logo", extensions: ["png", "jpg", "jpeg", "webp"], maxKb: 2048, label: "الشعار" },
  logo_white: { setting: "site_logo_white", extensions: ["png", "jpg", "jpeg", "webp"], maxKb: 2048, label: "الشعار الأبيض" },
  favicon: { setting: "site_favicon", extensions: ["png", "ico"], maxKb: 1024, label: "أيقونة الموقع" },
  og_image: { setting: "site_og_image", extensions: ["png", "jpg", "jpeg", "webp"], maxKb: 3072, label: "صورة المشاركة" },
};

/** POST {admin}/logo */
export async function uploadLogos(ctx: Ctx, files: Record<string, UploadedFile | null>): Promise<Flash> {
  for (const [field, rule] of Object.entries(LOGO_FIELDS)) {
    const file = files[field];
    if (!file) continue;
    if (!rule.extensions.includes(extensionOf(file.name))) return { error: `${rule.label}: الملف يجب أن يكون من نوع ${rule.extensions.join(" أو ")}` };
    if (file.bytes.byteLength > rule.maxKb * 1024) return { error: `${rule.label}: حجم الملف يجب ألا يتجاوز ${rule.maxKb / 1024} ميجابايت` };
  }
  let uploaded = false;
  for (const [field, rule] of Object.entries(LOGO_FIELDS)) {
    const file = files[field];
    if (!file) continue;
    await deleteUpload(ctx, await getSetting(ctx.db, rule.setting, "") || null);
    await setSettings(ctx.db, { [rule.setting]: await storeUpload(ctx, file, "site") });
    uploaded = true;
  }
  return uploaded ? { success: "تم رفع الشعار بنجاح!" } : { error: "لم يتم اختيار أي ملف للرفع" };
}
