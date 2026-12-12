import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { contentConfig, contentList, contentOf } from "@/db/adminContent";
import { contentItems, siteSettings } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { contentReorderHandler, contentResourceHandler, contentToggleHandler, siteSettingsHandler } from "@/lib/admin-content-http";
import type { PublicStore } from "@/lib/storage/public-store";
import { buildData, createContent, deleteContent, reorderContent, toggleContent, updateContent } from "@/services/adminContent";
import { saveSiteSettings, uploadLogos } from "@/services/adminSiteSettings";
import { decodeFlash } from "@/views/flash";
import { createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  process.env.APP_URL = "https://app.test";
});

class MemoryStore implements PublicStore {
  files = new Map<string, unknown>();
  async put(path: string, bytes: Uint8Array) {
    this.files.set(path, bytes);
  }
  async delete(path: string) {
    this.files.delete(path);
  }
}
const store = new MemoryStore();
const ctx = () => makeCtx(db, { now: () => new Date("2026-12-12T09:00:00Z"), uploads: store });
const png = (name = "a.png", size = 3) => ({ name, type: "image/png", bytes: new Uint8Array(size) });
const settingOf = async (key: string) => (await db.select().from(siteSettings).where(eq(siteSettings.key, key)))[0]?.value;

describe("أنواع المحتوى", () => {
  it("الأحد عشر نوعًا والنوع المجهول يرجع للرئيسية", () => {
    expect(contentConfig("testimonials")).toEqual({ label: "شهادات العملاء", type: "testimonial", page: "home" });
    expect(contentConfig("service-details")).toMatchObject({ type: "service_detail", page: "services" });
    expect(contentConfig("process-steps")).toMatchObject({ type: "process_step", page: "consultations" });
    expect(contentConfig("zzz")).toEqual({ label: "zzz", type: "zzz", page: "home" });
  });
});

describe("buildData", () => {
  it("الحقول الفارغة تُحذف والنشاط افتراضيًا true", () => {
    expect(buildData({ title: "  عنوان ", subtitle: "", body: "  " })).toEqual({ title: "عنوان", isActive: true });
    expect(buildData({ title: "x", is_active: "0" }).isActive).toBe(false);
    expect(buildData({ title: "x", is_active: "1" }).isActive).toBe(true);
  });
  it("meta: القوائم متعددة الأسطر مصفوفات والباقي نص، وتحذف الأسطر الفارغة", () => {
    expect(buildData({ meta_sub_goals: "أ\n\n ب \r\n0\nج", meta_rating: "4.5", meta_avatar_letter: "", other: "x" }).meta).toEqual({ sub_goals: ["أ", "ب", "ج"], rating: "4.5", avatar_letter: null });
    expect(buildData({ title: "x" }).meta).toBeUndefined();
  });
});

describe("خدمة المحتوى", () => {
  it("إنشاء: النوع والصفحة من الإعداد والترتيب التالي لكل نوع/صفحة", async () => {
    await createContent(ctx(), "stats", { title: "أ" }, null);
    await createContent(ctx(), "stats", { title: "ب", icon: "fas fa-x", is_active: "0" }, null);
    await createContent(ctx(), "features", { title: "ج" }, null);
    const stats = await contentList(db, contentConfig("stats"));
    expect(stats.map((i) => [i.title, i.isActive])).toEqual([["أ", true], ["ب", false]]);
    expect((await db.select().from(contentItems).where(eq(contentItems.type, "stat")).orderBy(contentItems.id)).map((r) => [r.order, r.page])).toEqual([[1, "home"], [2, "home"]]);
    expect((await db.select().from(contentItems).where(eq(contentItems.type, "feature")))[0]!.order).toBe(1);
    expect(await createContent(ctx(), "stats", { title: "د" }, null)).toEqual({ success: "تم إضافة العنصر بنجاح." });
  });

  it("الصورة: الملف يغلب الرابط، والرابط وحده يُحفظ، والتعديل يحذف القديمة", async () => {
    await createContent(ctx(), "team", { title: "س", image_url: "https://x.test/a.png" }, png());
    const [a] = await db.select().from(contentItems);
    expect(a!.image).toMatch(/^uploads\/content\/[A-Za-z0-9]{40}\.png$/);
    expect(store.files.has(a!.image!)).toBe(true);

    await updateContent(ctx(), a!.id, { title: "س" }, png("b.png"));
    const [b] = await db.select().from(contentItems);
    expect(b!.image).not.toBe(a!.image);
    expect(store.files.has(a!.image!)).toBe(false);

    await updateContent(ctx(), a!.id, { title: "س", image_url: "https://x.test/c.png" }, null);
    expect((await db.select().from(contentItems))[0]!.image).toBe("https://x.test/c.png");
    await updateContent(ctx(), a!.id, { title: "س" }, null); // لا ملف ولا رابط: الصورة كما هي
    expect((await db.select().from(contentItems))[0]!.image).toBe("https://x.test/c.png");
  });

  it("التعديل لا يمسح حقلًا نصيًا يُترك فارغًا (السلوك القديم) ويبدّل meta كاملة", async () => {
    await createContent(ctx(), "goals", { title: "هدف", body: "نص", meta_sub_goals: "أ\nب" }, null);
    const [g] = await db.select().from(contentItems);
    await updateContent(ctx(), g!.id, { title: "جديد", body: "", is_active: "0", meta_sub_goals: "ج\nد" }, null);
    const [after] = await db.select().from(contentItems);
    expect(after).toMatchObject({ title: "جديد", body: "نص", isActive: false, meta: { sub_goals: ["ج", "د"] } });
    await expect(updateContent(ctx(), 999, {}, null)).rejects.toMatchObject({ status: 404 });
  });

  it("الحذف يزيل الملف المرفوع والرابط الخارجي لا يُلمس", async () => {
    await createContent(ctx(), "team", { title: "س" }, png());
    const [a] = await db.select().from(contentItems);
    expect(await deleteContent(ctx(), a!.id)).toEqual({ success: "تم حذف العنصر بنجاح." });
    expect(store.files.has(a!.image!)).toBe(false);
    await expect(deleteContent(ctx(), a!.id)).rejects.toMatchObject({ status: 404 });
  });

  it("التفعيل يقلب الحالة والرسالة حسب الحالة الجديدة", async () => {
    await createContent(ctx(), "stats", { title: "س" }, null);
    const [a] = await db.select().from(contentItems);
    expect(await toggleContent(ctx(), a!.id)).toEqual({ success: "تم تعطيل العنصر." });
    expect((await contentOf(db, a!.id))!.isActive).toBe(false);
    expect(await toggleContent(ctx(), a!.id)).toEqual({ success: "تم تفعيل العنصر." });
    await expect(toggleContent(ctx(), 999)).rejects.toMatchObject({ status: 404 });
  });

  it("إعادة الترتيب: الموضع من 1 والمعرّفات المجهولة تُتجاهل وغير المصفوفة لا شيء", async () => {
    for (const t of ["أ", "ب", "ج"]) await createContent(ctx(), "stats", { title: t }, null);
    const ids = (await contentList(db, contentConfig("stats"))).map((i) => i.id);
    await reorderContent(ctx(), [ids[2], ids[0], 9999, "x", ids[1]]);
    expect((await contentList(db, contentConfig("stats"))).map((i) => i.title)).toEqual(["ج", "أ", "ب"]);
    await reorderContent(ctx(), "nope");
    expect((await contentList(db, contentConfig("stats"))).map((i) => i.title)).toEqual(["ج", "أ", "ب"]);
  });
});

describe("إعدادات الموقع", () => {
  it("يحفظ المفاتيح المرسلة فقط، والفارغ يصير null، وغير المعروفة تتجاهل", async () => {
    await db.insert(siteSettings).values({ key: "phone", value: "قديم" });
    const flash = await saveSiteSettings(ctx(), "contact", { phone: " 0501 ", email: "", address: undefined, evil: "x", color_gold: "#fff" }, {});
    expect(flash).toEqual({ success: "تم حفظ معلومات التواصل بنجاح." });
    expect(await settingOf("phone")).toBe("0501");
    expect(await settingOf("email")).toBeNull();
    expect(await settingOf("address")).toBeUndefined();
    expect(await settingOf("evil")).toBeUndefined();
    expect(await settingOf("color_gold")).toBeUndefined();
    expect(await saveSiteSettings(ctx(), "nope", {}, {})).toBeNull();
  });

  it("Hero: صورة مرفوعة أو رابط، والرابط يُتجاهل مع الملف", async () => {
    await saveSiteSettings(ctx(), "hero", { hero_title_1: "ع", hero_image_url: "https://x.test/h.png", home_cta_image_url: "https://x.test/c.png" }, { hero_image: png(), home_cta_image: null });
    expect(await settingOf("hero_image")).toMatch(/^uploads\/site\//);
    expect(await settingOf("home_cta_image")).toBe("https://x.test/c.png");
    expect(await settingOf("hero_title_1")).toBe("ع");
  });

  it("من نحن والرؤية: الصور ملفات فقط (الرابط لا يُقبل)", async () => {
    await saveSiteSettings(ctx(), "about", { about_hero_image_url: "https://x.test/a.png", about_story_p1: "ف" }, { about_story_image: png() });
    expect(await settingOf("about_hero_image")).toBeUndefined();
    expect(await settingOf("about_story_image")).toMatch(/^uploads\/site\//);
    await saveSiteSettings(ctx(), "vision", { vision_title: "ر" }, { vision_image: png(), mission_image: png() });
    expect(await settingOf("mission_image")).toMatch(/^uploads\/site\//);
  });
});

describe("رفع الشعار", () => {
  it("بدون ملف: خطأ، ومع ملف: يحفظ ويحذف القديم", async () => {
    expect(await uploadLogos(ctx(), {})).toEqual({ error: "لم يتم اختيار أي ملف للرفع" });
    expect(await uploadLogos(ctx(), { logo: png("l.png"), favicon: png("f.ico") })).toEqual({ success: "تم رفع الشعار بنجاح!" });
    const old = (await settingOf("site_logo"))!;
    expect(old).toMatch(/^uploads\/site\//);
    expect(await settingOf("site_favicon")).toMatch(/\.ico$/);
    await uploadLogos(ctx(), { logo: png("l2.png") });
    expect(store.files.has(old)).toBe(false);
    expect(await settingOf("site_logo")).not.toBe(old);
  });
  it("النوع والحجم لكل حقل ولا يُحفظ شيء عند الفشل", async () => {
    expect((await uploadLogos(ctx(), { logo: png("l.gif") })).error).toContain("png");
    expect((await uploadLogos(ctx(), { favicon: png("f.jpg") })).error).toContain("ico");
    expect((await uploadLogos(ctx(), { logo: png("l.png", 2049 * 1024) })).error).toContain("2 ميجابايت");
    expect((await uploadLogos(ctx(), { og_image: png("o.png", 3073 * 1024) })).error).toContain("3 ميجابايت");
    expect((await uploadLogos(ctx(), { favicon: png("f.png", 1025 * 1024) })).error).toContain("1 ميجابايت");
    expect((await uploadLogos(ctx(), { logo: png("ok.png"), og_image: png("o.png", 3073 * 1024) })).error).toBeTruthy();
    expect(await settingOf("site_logo")).toBeUndefined();
  });
});

describe("معالجات HTTP", () => {
  async function req(userId: number | null, fields: Record<string, string | File> = {}, url = "https://app.test/control-panel/x", method = "POST", json?: unknown) {
    const cookie = userId ? `${SESSION_COOKIE}=${(await createSession(db, { userId, remember: false } as never)).token}` : "";
    if (method === "GET") return new Request(url, { headers: { cookie } });
    if (json !== undefined) return new Request(url, { method, headers: { cookie, "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(json) });
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, v);
    return new Request(url, { method, headers: { cookie }, body });
  }
  const flashOf = (res: Response) => {
    const raw = res.headers.getSetCookie().find((c) => c.startsWith("bp_flash="));
    return raw ? decodeFlash(decodeURIComponent(raw.split(";")[0]!.slice("bp_flash=".length))) : {};
  };
  const loc = (res: Response) => new URL(res.headers.get("location")!).pathname;

  it("الزائر للدخول وغير الأدمن للرئيسية ولا يتغير شيء", async () => {
    await createContent(ctx(), "stats", { title: "أ" }, null);
    const [a] = await db.select().from(contentItems);
    const counselor = await createUser(db, { role: "counselor" });
    expect(loc(await contentResourceHandler(ctx(), await req(null, { _method: "DELETE" }), "stats", String(a!.id), "POST"))).toBe("/auth/access");
    expect(loc(await contentResourceHandler(ctx(), await req(counselor.id, { _method: "DELETE" }), "stats", String(a!.id), "POST"))).toBe("/");
    expect(loc(await contentToggleHandler(ctx(), await req(counselor.id, { _method: "PATCH" }), "stats", String(a!.id), "POST"))).toBe("/");
    expect(loc(await siteSettingsHandler(ctx(), await req(counselor.id, { _method: "PUT", phone: "1" }), "contact", "POST"))).toBe("/");
    const json = await contentReorderHandler(ctx(), await req(counselor.id, {}, "https://app.test/x", "POST", { ids: [a!.id] }));
    expect(json.status).toBe(403);
    expect(await db.select().from(contentItems)).toHaveLength(1);
    expect(await settingOf("phone")).toBeUndefined();
  });

  it("تعديل وحذف وتفعيل وإعادة ترتيب عبر HTTP", async () => {
    const admin = await createUser(db, { role: "admin" });
    await createContent(ctx(), "stats", { title: "أ" }, null);
    await createContent(ctx(), "stats", { title: "ب" }, null);
    const [a, b] = await contentList(db, contentConfig("stats"));

    const upd = await contentResourceHandler(ctx(), await req(admin.id, { _method: "PUT", title: "جديد" }), "stats", String(a!.id), "POST");
    expect(loc(upd)).toBe("/control-panel/content/stats");
    expect(flashOf(upd).success).toBe("تم تحديث العنصر بنجاح.");
    expect((await contentOf(db, a!.id))!.title).toBe("جديد");

    const tog = await contentToggleHandler(ctx(), await req(admin.id, { _method: "PATCH" }), "stats", String(a!.id), "POST");
    expect(flashOf(tog).success).toBe("تم تعطيل العنصر.");
    expect((await contentToggleHandler(ctx(), await req(admin.id, {}), "stats", String(a!.id), "POST")).status).toBe(405);

    const re = await contentReorderHandler(ctx(), await req(admin.id, {}, "https://app.test/control-panel/content/stats/reorder", "POST", { ids: [b!.id, a!.id] }));
    expect(await re.json()).toEqual({ success: true });
    expect((await contentList(db, contentConfig("stats"))).map((i) => i.id)).toEqual([b!.id, a!.id]);

    expect((await contentResourceHandler(ctx(), await req(admin.id, { title: "x" }), "stats", String(a!.id), "POST")).status).toBe(405);
    const del = await contentResourceHandler(ctx(), await req(admin.id, { _method: "DELETE" }), "stats", String(a!.id), "POST");
    expect(flashOf(del).success).toBe("تم حذف العنصر بنجاح.");
    expect((await contentResourceHandler(ctx(), await req(admin.id, { _method: "DELETE" }), "stats", String(a!.id), "POST")).status).toBe(404);
    expect((await contentResourceHandler(ctx(), await req(admin.id, { _method: "PUT", title: "x" }), "stats", "999", "POST")).status).toBe(404);
  });

  it("إعدادات الموقع: PUT يحفظ ويرجع للصفحة، والقسم المجهول 404 وغير PUT 405", async () => {
    const admin = await createUser(db, { role: "admin" });
    const res = await siteSettingsHandler(ctx(), await req(admin.id, { _method: "PUT", site_name: "الطريق", hero_image: png() as unknown as File }, "https://app.test/control-panel/site-settings/seo"), "seo", "POST");
    expect(loc(res)).toBe("/control-panel/site-settings");
    expect(flashOf(res).success).toBe("تم حفظ إعدادات SEO بنجاح.");
    expect(await settingOf("site_name")).toBe("الطريق");
    expect((await siteSettingsHandler(ctx(), await req(admin.id, { _method: "PUT" }), "zzz", "POST")).status).toBe(404);
    expect((await siteSettingsHandler(ctx(), await req(admin.id, { site_name: "x" }), "seo", "POST")).status).toBe(405);
  });
});
