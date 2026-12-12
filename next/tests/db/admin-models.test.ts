import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { adminModelOf, adminModels } from "@/db/adminModels";
import { analysisModels } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { modelReorderHandler, modelResourceHandler, modelToggleHandler } from "@/lib/admin-models-http";
import { createModel, deleteModel, reorderModels, toggleModel, updateModel } from "@/services/adminModels";
import { decodeFlash } from "@/views/flash";
import { createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";
import { MemoryStore } from "../helpers/store";
import { makeXlsx } from "../helpers/xlsx";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  process.env.APP_URL = "https://app.test";
});

const store = new MemoryStore();
const ctx = () => makeCtx(db, { now: () => new Date("2026-12-12T09:00:00Z"), store });
const sheet = [{ name: "نموذج", rows: [["العنوان"], ["المهام"], ["وصف المهمة", "x"]] }];
const xlsx = (name = "m.xlsx", rows = sheet) => ({ name, type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", bytes: makeXlsx(rows) });
const rowOf = async () => (await db.select().from(analysisModels).orderBy(analysisModels.id)).at(-1)!;

describe("إنشاء النموذج", () => {
  it("يحفظ الملف في المخزن الخاص ويحلل الورقة ويضبط القيم الافتراضية", async () => {
    expect(await createModel(ctx(), { name: "  نموذج الكفاءات " }, xlsx("اصلي.xlsx"))).toEqual({ success: 'تم إنشاء النموذج "نموذج الكفاءات" بنجاح!' });
    const m = await rowOf();
    expect(m).toMatchObject({ name: "نموذج الكفاءات", slug: "nmwdhj-alkfaat", icon: "fa-file-alt", color: "#D4AF37", description: null, originalFileName: "اصلي.xlsx", isActive: true, isFeatured: false, order: 1 });
    expect(m.filePath).toMatch(/^analysis-models\/[A-Za-z0-9]{40}\.xlsx$/);
    expect(store.files.has(m.filePath!)).toBe(true);
    expect(m.structure).toEqual({ sheet_count: 1, form_type: "multi_sheet" });
    const sheets = (m.data as { sheets: { title: string; sections: { title: string }[] }[] }).sheets;
    expect(sheets[0]).toMatchObject({ title: "نموذج" });
    expect(sheets[0]!.sections.map((s) => s.title)).toEqual(["المهام"]);
  });

  it("slug فريد name-1 وname-2 والترتيب التالي", async () => {
    for (let i = 0; i < 3; i++) await createModel(ctx(), { name: "Same" }, xlsx());
    expect((await db.select().from(analysisModels).orderBy(analysisModels.id)).map((r) => [r.slug, r.order])).toEqual([["same", 1], ["same-1", 2], ["same-2", 3]]);
  });

  it("الخيارات: غير المميز افتراضيًا، والمميز عند إرساله", async () => {
    await createModel(ctx(), { name: "A", is_featured: "1", is_active: "0", icon: "fa-x", color: "#fff", description: "وصف" }, xlsx());
    expect(await rowOf()).toMatchObject({ isFeatured: true, isActive: false, icon: "fa-x", color: "#fff", description: "وصف" });
  });

  it("التحقق: الاسم والملف والنوع والحجم، ولا يُحفظ شيء", async () => {
    const r1 = await createModel(ctx(), { name: "" }, null);
    expect(r1.errors).toMatchObject({ name: expect.any(String), excel_file: "ملف Excel مطلوب" });
    expect(r1.old).toMatchObject({ name: "" });
    expect((await createModel(ctx(), { name: "x" }, { name: "a.pdf", type: "application/pdf", bytes: new Uint8Array(3) })).errors?.excel_file).toContain("xlsx, xls, csv");
    expect((await createModel(ctx(), { name: "x" }, { name: "a.xlsx", type: "", bytes: new Uint8Array(10241 * 1024) })).errors?.excel_file).toContain("10 ميجابايت");
    expect((await createModel(ctx(), { name: "x" }, { name: "a.xls", type: "", bytes: new Uint8Array(3) })).errors?.excel_file).toContain("xls");
    expect((await createModel(ctx(), { name: "x" }, { name: "a.xlsx", type: "", bytes: new TextEncoder().encode("junk") })).errors?.excel_file).toContain("xlsx");
    expect((await createModel(ctx(), { name: "x".repeat(256), icon: "i".repeat(51), color: "c".repeat(21) }, xlsx())).errors).toMatchObject({ name: expect.any(String), icon: expect.any(String), color: expect.any(String) });
    expect(await db.select().from(analysisModels)).toHaveLength(0);
  });

  it("csv مقبول", async () => {
    await createModel(ctx(), { name: "C" }, { name: "d.csv", type: "text/csv", bytes: new TextEncoder().encode("المهام\nوصف المهمة,x\n") });
    const m = await rowOf();
    expect(m.filePath).toMatch(/\.csv$/);
    expect((m.data as { sheets: { title: string }[] }).sheets[0]!.title).toBe("Worksheet");
  });
});

describe("تعديل وحذف وتفعيل", () => {
  it("التعديل بدون ملف يبقي الملف والبيانات، وبملف جديد يحذف القديم ويعيد التحليل", async () => {
    await createModel(ctx(), { name: "A" }, xlsx());
    const before = await rowOf();
    expect(await updateModel(ctx(), before.id, { name: "B", icon: "", color: "" }, null)).toEqual({ success: "تم تحديث النموذج بنجاح!" });
    expect(await rowOf()).toMatchObject({ name: "B", slug: "a", icon: "fa-file-alt", color: "#D4AF37", filePath: before.filePath, data: before.data });

    await updateModel(ctx(), before.id, { name: "B" }, xlsx("جديد.xlsx", [{ name: "ورقة ثانية", rows: [["x"]] }]));
    const after = await rowOf();
    expect(after.originalFileName).toBe("جديد.xlsx");
    expect(after.filePath).not.toBe(before.filePath);
    expect(store.files.has(before.filePath!)).toBe(false);
    expect(store.files.has(after.filePath!)).toBe(true);
    expect((after.data as { sheets: { title: string }[] }).sheets[0]!.title).toBe("ورقة ثانية");
  });

  it("التعديل: إلغاء تحديد «مفعّل» لا يعطّل (السلوك القديم) و«مميز» يتبع الصندوق", async () => {
    await createModel(ctx(), { name: "A", is_featured: "1" }, xlsx());
    const { id } = await rowOf();
    await updateModel(ctx(), id, { name: "A" }, null);
    expect(await rowOf()).toMatchObject({ isActive: true, isFeatured: false });
    await updateModel(ctx(), id, { name: "A", is_active: "0", is_featured: "1" }, null);
    expect(await rowOf()).toMatchObject({ isActive: false, isFeatured: true });
  });

  it("خطأ التحقق عند التعديل لا يغيّر شيئًا ولا يمس الملف", async () => {
    await createModel(ctx(), { name: "A" }, xlsx());
    const before = await rowOf();
    const bad = await updateModel(ctx(), before.id, { name: "" }, { name: "x.pdf", type: "", bytes: new Uint8Array(1) });
    expect(bad.errors).toMatchObject({ name: expect.any(String), excel_file: expect.any(String) });
    expect(await rowOf()).toMatchObject({ name: "A", filePath: before.filePath });
    expect(store.files.has(before.filePath!)).toBe(true);
    await expect(updateModel(ctx(), 999, { name: "x" }, null)).rejects.toMatchObject({ status: 404 });
  });

  it("الحذف يزيل الصف والملف، والتفعيل يقلب الحالة", async () => {
    await createModel(ctx(), { name: "A" }, xlsx());
    const m = await rowOf();
    expect(await toggleModel(ctx(), m.id)).toEqual({ success: "تم إلغاء تفعيل النموذج" });
    expect((await adminModelOf(db, m.id))!.is_active).toBe(false);
    expect(await toggleModel(ctx(), m.id)).toEqual({ success: "تم تفعيل النموذج" });
    expect(await deleteModel(ctx(), m.id)).toEqual({ success: 'تم حذف النموذج "A" بنجاح!' });
    expect(store.files.has(m.filePath!)).toBe(false);
    expect(await db.select().from(analysisModels)).toHaveLength(0);
    await expect(deleteModel(ctx(), m.id)).rejects.toMatchObject({ status: 404 });
    await expect(toggleModel(ctx(), m.id)).rejects.toMatchObject({ status: 404 });
  });
});

describe("القائمة والترتيب", () => {
  it("ordered(): بالترتيب ثم الأحدث، والأعداد المخزنة صفر كما في القالب القديم", async () => {
    const t = (n: number) => new Date(Date.UTC(2026, 0, n));
    await db.insert(analysisModels).values([
      { name: "b", slug: "b", order: 1, createdAt: t(1) },
      { name: "c", slug: "c", order: 1, createdAt: t(2) },
      { name: "a", slug: "a", order: 0, createdAt: t(1) },
    ]);
    const rows = await adminModels(db);
    expect(rows.map((r) => r.name)).toEqual(["a", "c", "b"]);
    expect(rows[0]).toMatchObject({ row_count: 0, column_count: 0, has_data: false });
  });

  it("إعادة الترتيب: المواضع من صفر، وغير الصالح يرجع بالأخطاء دون تغيير", async () => {
    await db.insert(analysisModels).values([{ name: "a", slug: "a" }, { name: "b", slug: "b" }]);
    const [a, b] = await adminModels(db);
    expect(await reorderModels(ctx(), [b!.id, String(a!.id)])).toEqual({ ok: true });
    expect((await adminModels(db)).map((r) => r.name)).toEqual(["b", "a"]);
    expect((await db.select().from(analysisModels).orderBy(analysisModels.order)).map((r) => r.order)).toEqual([0, 1]);
    expect(await reorderModels(ctx(), [])).toMatchObject({ ok: false, errors: { order: expect.any(Array) } });
    expect(await reorderModels(ctx(), "x")).toMatchObject({ ok: false });
    expect(await reorderModels(ctx(), [a!.id, "zz", 9999])).toMatchObject({ ok: false, errors: { "order.1": expect.any(Array) } });
    expect(await reorderModels(ctx(), [a!.id, 9999])).toMatchObject({ ok: false, errors: { "order.1": expect.any(Array) } });
    expect((await adminModels(db)).map((r) => r.name)).toEqual(["b", "a"]);
  });
});

describe("معالجات HTTP", () => {
  async function req(userId: number | null, fields: Record<string, string | File> = {}, url = "https://app.test/control-panel/x", json?: unknown) {
    const cookie = userId ? `${SESSION_COOKIE}=${(await createSession(db, { userId, remember: false } as never)).token}` : "";
    if (json !== undefined) return new Request(url, { method: "POST", headers: { cookie, "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(json) });
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, v);
    return new Request(url, { method: "POST", headers: { cookie }, body });
  }
  const flashOf = (res: Response) => {
    const raw = res.headers.getSetCookie().find((c) => c.startsWith("bp_flash="));
    return raw ? decodeFlash(decodeURIComponent(raw.split(";")[0]!.slice("bp_flash=".length))) : {};
  };
  const loc = (res: Response) => new URL(res.headers.get("location")!).pathname;

  it("الزائر للدخول وغير الأدمن للرئيسية ولا يتغير شيء", async () => {
    await createModel(ctx(), { name: "A" }, xlsx());
    const { id } = await rowOf();
    const counselor = await createUser(db, { role: "counselor" });
    expect(loc(await modelResourceHandler(ctx(), await req(null, { _method: "DELETE" }), String(id), "POST"))).toBe("/auth/access");
    expect(loc(await modelResourceHandler(ctx(), await req(counselor.id, { _method: "DELETE" }), String(id), "POST"))).toBe("/");
    expect(loc(await modelToggleHandler(ctx(), await req(counselor.id, { _method: "PATCH" }), String(id), "POST"))).toBe("/");
    expect((await modelReorderHandler(ctx(), await req(counselor.id, {}, "https://app.test/x", { order: [id] }))).status).toBe(403);
    expect(await db.select().from(analysisModels)).toHaveLength(1);
  });

  it("تعديل بملف وتفعيل وحذف عبر HTTP", async () => {
    const admin = await createUser(db, { role: "admin" });
    await createModel(ctx(), { name: "A" }, xlsx());
    const { id } = await rowOf();
    const file = new File([makeXlsx(sheet) as BlobPart], "n.xlsx");
    const upd = await modelResourceHandler(ctx(), await req(admin.id, { _method: "PUT", name: "B", excel_file: file }), String(id), "POST");
    expect(loc(upd)).toBe("/control-panel/analysis-models");
    expect(flashOf(upd).success).toBe("تم تحديث النموذج بنجاح!");
    expect(await rowOf()).toMatchObject({ name: "B", originalFileName: "n.xlsx" });

    const bad = await modelResourceHandler(ctx(), await req(admin.id, { _method: "PUT", name: "" }), String(id), "POST");
    expect(loc(bad)).toBe(`/control-panel/analysis-models/${id}/edit`);
    expect(flashOf(bad).errors?.name).toBeTruthy();

    expect(flashOf(await modelToggleHandler(ctx(), await req(admin.id, { _method: "PATCH" }), String(id), "POST")).success).toBe("تم إلغاء تفعيل النموذج");
    expect((await modelToggleHandler(ctx(), await req(admin.id, {}), String(id), "POST")).status).toBe(405);
    expect((await modelResourceHandler(ctx(), await req(admin.id, { name: "x" }), String(id), "POST")).status).toBe(405);

    expect(flashOf(await modelResourceHandler(ctx(), await req(admin.id, { _method: "DELETE" }), String(id), "POST")).success).toBe('تم حذف النموذج "B" بنجاح!');
    expect((await modelResourceHandler(ctx(), await req(admin.id, { _method: "DELETE" }), String(id), "POST")).status).toBe(404);
    expect((await modelResourceHandler(ctx(), await req(admin.id, { _method: "PUT", name: "x" }), "999", "POST")).status).toBe(404);
  });

  it("إعادة الترتيب JSON: نجاح و422 بالأخطاء", async () => {
    const admin = await createUser(db, { role: "admin" });
    await db.insert(analysisModels).values([{ name: "a", slug: "a" }, { name: "b", slug: "b" }]);
    const [a, b] = await adminModels(db);
    const ok = await modelReorderHandler(ctx(), await req(admin.id, {}, "https://app.test/control-panel/analysis-models/reorder", { order: [b!.id, a!.id] }));
    expect(await ok.json()).toEqual({ success: true });
    expect((await adminModels(db)).map((r) => r.name)).toEqual(["b", "a"]);
    const bad = await modelReorderHandler(ctx(), await req(admin.id, {}, "https://app.test/x", { order: [9999] }));
    expect(bad.status).toBe(422);
    expect(((await bad.json()) as { errors: object }).errors).toHaveProperty("order.0");
  });
});

