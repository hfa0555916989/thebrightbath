import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { contentConfig, type ContentRow } from "@/db/adminContent";
import { buildView } from "@/views/context";
import { AdminContentCreate } from "@/views/admin/ContentCreate";
import { AdminContentEdit } from "@/views/admin/ContentEdit";
import { AdminContentIndex } from "@/views/admin/ContentIndex";
import { AdminLogoUpload } from "@/views/admin/LogoUpload";
import { AdminSiteSettings } from "@/views/admin/SiteSettings";

const view = (flash = {}, settings: Record<string, string> = {}) => buildView(settings, { id: 1, name: "المدير", email: "a@x.test", role: "admin" }, flash, "/");
const noop = async () => {};
const clean = (html: string) => expect(html).not.toMatch(/undefined|\bNaN\b|\[object|TODO\(blade\)/);

const item = (over: Partial<ContentRow> = {}): ContentRow => {
  const meta = over.meta ?? null;
  return {
    id: 7, title: "عنوان <b>", subtitle: "فرعي", body: "نص", image: null, imageUrl: "/storage/none", icon: "fas fa-star", color: "#112233", link: null, isActive: true, meta,
    getMeta: <T,>(key: string, fallback?: T) => ((meta as Record<string, unknown> | null)?.[key] ?? fallback) as T,
    ...over,
  };
};

describe("المحتوى المتكرر", () => {
  it("القائمة: العدادات والتفعيل والحذف بـ _method وروابط التعديل والترتيب", () => {
    const html = renderToStaticMarkup(
      <AdminContentIndex view={view()} type="stats" config={contentConfig("stats")} items={[item(), item({ id: 8, isActive: false, image: "uploads/content/a.png", imageUrl: "/uploads/content/a.png", icon: null })]} />,
    );
    clean(html);
    expect(html).toContain("الإحصائيات");
    expect(html).toContain("عنوان &lt;b&gt;");
    expect(html).toContain("/control-panel/content/stats/create");
    expect(html).toContain("/control-panel/content/stats/7/edit");
    expect(html).toContain("/control-panel/content/stats/7/toggle");
    expect(html).toMatch(/name="_method"[^>]*value="PATCH"|value="PATCH"[^>]*name="_method"/);
    expect(html).toMatch(/name="_method"[^>]*value="DELETE"|value="DELETE"[^>]*name="_method"/);
    expect(html).toContain("/control-panel/content/stats/reorder");
    expect(html).toContain('data-id="8"');
    expect(html).toContain("معطّل");
    expect(html).toContain("/uploads/content/a.png");
  });

  it("القائمة الفارغة: رسالة وزر الإضافة", () => {
    const html = renderToStaticMarkup(<AdminContentIndex view={view()} type="team" config={contentConfig("team")} items={[]} />);
    clean(html);
    expect(html).toContain("لا توجد عناصر بعد");
    expect(html).not.toContain('id="sortable-list"');
  });

  it("الإنشاء: النموذج وحقول meta حسب النوع فقط", () => {
    const render = (type: string) => renderToStaticMarkup(<AdminContentCreate view={view()} type={type} config={contentConfig(type)} action={noop} />);
    const testimonials = render("testimonials");
    clean(testimonials);
    expect(testimonials).toContain('name="meta_rating"');
    expect(testimonials).toContain('name="meta_avatar_letter"');
    expect(testimonials).not.toContain("meta_sub_goals");
    expect(render("goals")).toContain('name="meta_sub_goals"');
    expect(render("service-details")).toContain('name="meta_btn_text"');
    expect(render("stats")).not.toContain("meta_");
    expect(testimonials).toContain('type="file"'); // a server action sets multipart itself
    expect(testimonials).toContain("حفظ العنصر");
  });

  it("التعديل: PUT والقيم الحالية والقوائم أسطر والرابط الخارجي للصورة", () => {
    const html = renderToStaticMarkup(
      <AdminContentEdit view={view()} type="goals" config={contentConfig("goals")} item={item({ image: "https://x.test/p.png", imageUrl: "https://x.test/p.png", meta: { sub_goals: ["أ", "ب"] } })} />,
    );
    clean(html);
    expect(html).toContain("/control-panel/content/goals/7");
    expect(html).toMatch(/name="_method"[^>]*value="PUT"|value="PUT"[^>]*name="_method"/);
    expect(html).toContain("تعديل: عنوان &lt;b&gt;");
    expect(html).toMatch(/<textarea[^>]*name="meta_sub_goals"[^>]*>أ\nب<\/textarea>/);
    expect(html).toMatch(/name="image_url"[^>]*value="https:\/\/x.test\/p.png"|value="https:\/\/x.test\/p.png"[^>]*name="image_url"/);
    expect(html).toMatch(/name="is_active"[^>]*checked=""|checked=""[^>]*name="is_active"/);
  });

  it("التعديل: المعطّل غير محدد", () => {
    const html = renderToStaticMarkup(<AdminContentEdit view={view()} type="stats" config={contentConfig("stats")} item={item({ isActive: false })} />);
    expect(html).not.toMatch(/id="is_active"[^>]*checked|checked=""[^>]*id="is_active"/);
  });
});

describe("إعدادات الموقع والشعار", () => {
  it("كل تبويب نموذجه PUT على مساره وتحفظ القيم الحالية", () => {
    const html = renderToStaticMarkup(<AdminSiteSettings view={view({ success: "تم" }, { phone: "0501", color_gold: "#abcdef", about_story_p2: "ف2", hero_image: "uploads/site/h.png" })} />);
    clean(html);
    for (const name of ["visual", "contact", "social", "seo", "footer", "hero", "about", "vision", "contact-page"]) expect(html).toContain(`/control-panel/site-settings/${name}"`);
    expect((html.match(/name="_method"[^>]*value="PUT"|value="PUT"[^>]*name="_method"/g) ?? []).length).toBe(9);
    expect(html).toMatch(/name="phone"[^>]*value="0501"|value="0501"[^>]*name="phone"/);
    expect(html).toMatch(/name="color_gold"[^>]*value="#abcdef"|value="#abcdef"[^>]*name="color_gold"/);
    expect(html).toContain(">ف2</textarea>");
    expect(html).toContain("/uploads/site/h.png");
    expect(html).toContain("تم");
    expect(html).toContain("Tajawal"); // الخط الافتراضي
    expect(html).toContain("tab: &#x27;visual&#x27;");
    // نماذج الصور فقط multipart
    expect((html.match(/enctype="multipart\/form-data"/gi) ?? []).length).toBe(3);
  });

  it("الحقول: ستة ألوان وعشرة، ثلاث فقرات وأربع نقاط وثلاثة أسئلة", () => {
    const html = renderToStaticMarkup(<AdminSiteSettings view={view()} />);
    expect((html.match(/type="color"/g) ?? []).length).toBe(10);
    for (const n of ["about_story_p1", "about_story_p3", "mission_bullet4", "contact_faq3_q", "contact_faq3_a", "hero_image_url"]) expect(html).toContain(`name="${n}"`);
    expect(html).not.toContain('name="about_hero_image_url"');
  });

  it("الشعار: الحقول الأربعة والرسائل ومسار الرفع", () => {
    const html = renderToStaticMarkup(<AdminLogoUpload view={view({ error: "لم يتم اختيار أي ملف للرفع" })} time={1700000000} action={noop} />);
    clean(html);
    for (const n of ["logo", "logo_white", "favicon", "og_image"]) expect(html).toContain(`name="${n}"`);
    expect(html).toContain("لم يتم اختيار أي ملف للرفع");
    expect(html).toContain("?v=1700000000");
    const ok = renderToStaticMarkup(<AdminLogoUpload view={view({ success: "تم رفع الشعار بنجاح!" })} time={1} action={noop} />);
    expect(ok).toContain("تم رفع الشعار بنجاح!");
  });
});
