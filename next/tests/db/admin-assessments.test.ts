import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { adminAssessments, adminChapters, adminQuestions, attemptStats, attemptsForExport, attemptsPage, counselorOptions } from "@/db/adminAssessments";
import { assessmentAttempts, assessmentQuestions, assessments, bookChapters } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { assessmentResourceHandler, attemptsExportHandler, chapterResourceHandler, questionDeleteHandler } from "@/lib/admin-assessments-http";
import { slugify } from "@/lib/slug";
import type { PublicStore } from "@/lib/storage/public-store";
import { createAssessment, nestedQuestions, saveQuestions, updateAssessment, deleteQuestion } from "@/services/adminAssessments";
import { attemptsCsv, deleteAttempt, openAttempt, updateAttempt } from "@/services/adminAttempts";
import { createChapter, deleteChapter, updateChapter } from "@/services/adminChapters";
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

const NOW = new Date("2026-12-12T09:00:00Z"); // Saturday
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
const ctx = () => makeCtx(db, { now: () => NOW, uploads: store });
const png = { name: "a.png", type: "image/png", bytes: new Uint8Array([1, 2, 3]) };

describe("slugify", () => {
  it("إنجليزي وعربي وأرقام", () => {
    expect(slugify("Hello World!")).toBe("hello-world");
    expect(slugify("  --A_b--c ")).toBe("a-b-c");
    expect(slugify("الفصل 1")).toBe("alfsl-1");
    expect(slugify("؟؟")).toBe("");
  });
});

describe("الاختبارات", () => {
  const seed = async (over: Partial<typeof assessments.$inferInsert> = {}) => (await db.insert(assessments).values({ name: "هولاند", slug: "holland", ...over }).returning())[0]!;

  it("إنشاء: slug تلقائي وإعدادات افتراضية، والتحقق من الحدود", async () => {
    expect(await createAssessment(ctx(), { name: "My Test" })).toEqual({ success: "تم إنشاء الاختبار بنجاح" });
    const [a] = await db.select().from(assessments);
    expect(a).toMatchObject({ slug: "my-test", isActive: true, estimatedMinutes: 15 });
    expect((a!.configJson as { scale: Record<string, string> }).scale["3"]).toBe("محايد");

    expect((await createAssessment(ctx(), { name: "" })).errors?.name).toBeTruthy();
    expect((await createAssessment(ctx(), { name: "x", estimated_minutes: "4" })).errors?.estimated_minutes).toBeTruthy();
    expect((await createAssessment(ctx(), { name: "x", estimated_minutes: "121" })).errors?.estimated_minutes).toBeTruthy();
    expect((await createAssessment(ctx(), { name: "x", icon: "i".repeat(51) })).errors?.icon).toBeTruthy();
    expect((await createAssessment(ctx(), { name: "My Test" })).errors?.slug).toBeTruthy(); // نفس الرابط
    expect(await db.select().from(assessments)).toHaveLength(1);
  });

  it("تعديل: غياب مربع النشاط يعطّل، الحد الأدنى دقيقة، والرابط فريد، والصورة تُستبدل", async () => {
    const a = await seed({ isActive: true });
    await seed({ slug: "mbti", name: "MBTI" });
    const base = { name: "هولاند 2", slug: "holland", type: "interests", description: "وصف", estimated_minutes: "1", icon: "fa-x" };

    expect(await updateAssessment(ctx(), a.id, { ...base, is_active: "1" }, null)).toEqual({ success: "تم تحديث الاختبار بنجاح" });
    expect((await db.select().from(assessments).where(eq(assessments.id, a.id)))[0]).toMatchObject({ name: "هولاند 2", type: "interests", estimatedMinutes: 1, isActive: true });

    await updateAssessment(ctx(), a.id, { ...base, type: "", description: "" }, null);
    expect((await db.select().from(assessments).where(eq(assessments.id, a.id)))[0]).toMatchObject({ isActive: false, type: null, description: null });

    expect((await updateAssessment(ctx(), a.id, { ...base, slug: "mbti" }, null)).errors?.slug).toBeTruthy();
    expect((await updateAssessment(ctx(), a.id, { ...base, slug: "" }, null)).errors?.slug).toBeTruthy();
    expect((await updateAssessment(ctx(), a.id, { ...base, estimated_minutes: "0" }, null)).errors?.estimated_minutes).toBeTruthy();
    expect((await updateAssessment(ctx(), a.id, base, { ...png, name: "x.pdf", type: "application/pdf" })).errors?.image).toBeTruthy();

    await updateAssessment(ctx(), a.id, base, png);
    const first = (await db.select().from(assessments).where(eq(assessments.id, a.id)))[0]!.image!;
    expect(first).toMatch(/^uploads\/assessments\//);
    expect(store.files.has(first)).toBe(true);
    await updateAssessment(ctx(), a.id, base, png);
    expect(store.files.has(first)).toBe(false);
    await expect(updateAssessment(ctx(), 999, base, null)).rejects.toMatchObject({ status: 404 });
  });

  it("الأسئلة: قراءة الحقول المتداخلة، upsert بالكود، ورفض الناقص", async () => {
    const a = await seed();
    expect(nestedQuestions({ "questions[1][code]": "B", "questions[0][code]": "A", "questions[0][text_ar]": "س" })).toEqual([{ code: "A", text_ar: "س" }, { code: "B" }]);

    const form = { "questions[0][code]": "R1", "questions[0][text_ar]": "سؤال", "questions[0][dimension_key]": "R", "questions[1][code]": "R2", "questions[1][text_ar]": "سؤال 2", "questions[1][dimension_key]": "I", "questions[1][order]": "9" };
    expect(await saveQuestions(ctx(), a.id, form)).toEqual({ success: "تم حفظ الأسئلة بنجاح" });
    await saveQuestions(ctx(), a.id, { ...form, "questions[0][text_ar]": "معدّل" });
    const rows = await db.select().from(assessmentQuestions).orderBy(assessmentQuestions.code);
    expect(rows.map((r) => [r.code, r.textAr, r.order])).toEqual([["R1", "معدّل", 0], ["R2", "سؤال 2", 9]]);

    expect((await saveQuestions(ctx(), a.id, {})).error).toBeTruthy();
    expect((await saveQuestions(ctx(), a.id, { ...form, "questions[1][dimension_key]": "" })).error).toBeTruthy();
    expect((await saveQuestions(ctx(), a.id, { ...form, "questions[0][code]": "x".repeat(21) })).error).toBeTruthy();
    await expect(saveQuestions(ctx(), 999, form)).rejects.toMatchObject({ status: 404 });
    expect(await db.select().from(assessmentQuestions)).toHaveLength(2);
  });

  it("حذف السؤال يتأكد أنه يخص الاختبار", async () => {
    const a = await seed();
    const b = await seed({ slug: "mbti", name: "MBTI" });
    const [q] = await db.insert(assessmentQuestions).values({ assessmentId: a.id, code: "Q", textAr: "س", dimensionKey: "R" }).returning();
    await expect(deleteQuestion(ctx(), b.id, q!.id)).rejects.toMatchObject({ status: 404 });
    expect(await db.select().from(assessmentQuestions)).toHaveLength(1);
    expect(await deleteQuestion(ctx(), a.id, q!.id)).toEqual({ success: "تم حذف السؤال" });
    expect(await db.select().from(assessmentQuestions)).toHaveLength(0);
  });

  it("القائمة تعد الأسئلة والمحاولات", async () => {
    const a = await seed();
    await db.insert(assessmentQuestions).values([{ assessmentId: a.id, code: "1", textAr: "a", dimensionKey: "R" }, { assessmentId: a.id, code: "2", textAr: "b", dimensionKey: "R" }]);
    await db.insert(assessmentAttempts).values({ assessmentId: a.id, assessmentSlug: "holland" });
    expect(await adminAssessments(db)).toMatchObject([{ slug: "holland", questions_count: 2, attempts_count: 1 }]);
  });
});

describe("فصول الكتاب", () => {
  it("إنشاء: slug بالوقت، ترتيب افتراضي 1، is_free بوجود الحقل، النشر بالحالة", async () => {
    const f = { title: "الفصل الأول", content: "<p>x</p>", description: "وصف" };
    expect(await createChapter(ctx(), { ...f, status: "published", is_free: "on" }, png)).toEqual({ success: "تم إضافة الفصل بنجاح" });
    await createChapter(ctx(), f, null);
    const rows = await adminChapters(db);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ order: 1, is_free: true, is_published: true, excerpt: "وصف", content_html: "<p>x</p>" });
    expect(rows[0]!.slug).toBe(`alfsl-alawl-${Math.floor(NOW.getTime() / 1000)}`);
    expect(rows[0]!.cover).toMatch(/^uploads\/chapters\//);
    expect(rows[1]).toMatchObject({ is_free: false, is_published: false });
    expect(rows[1]!.slug).not.toBe(rows[0]!.slug); // نفس العنوان في نفس الثانية
  });

  it("التحقق: عنوان ومحتوى مطلوبان وترتيب ≥ 1", async () => {
    expect((await createChapter(ctx(), { title: "", content: "x" }, null)).errors?.title).toBeTruthy();
    expect((await createChapter(ctx(), { title: "t", content: "" }, null)).errors?.content).toBeTruthy();
    const bad = await createChapter(ctx(), { title: "t", content: "x", order: "0" }, null);
    expect(bad.errors?.order).toBeTruthy();
    expect(bad.error).toBeTruthy();
    expect(await db.select().from(bookChapters)).toHaveLength(0);
  });

  it("تعديل وحذف", async () => {
    await createChapter(ctx(), { title: "t", content: "c", order: "3", is_free: "on" }, png);
    const [c] = await adminChapters(db);
    const cover = c!.cover!;
    await updateChapter(ctx(), c!.id, { title: "جديد", content: "c2", status: "published" }, null);
    expect((await adminChapters(db))[0]).toMatchObject({ title: "جديد", order: 3, is_free: false, is_published: true, cover });
    await updateChapter(ctx(), c!.id, { title: "جديد", content: "c2" }, png);
    expect(store.files.has(cover)).toBe(false);
    await expect(updateChapter(ctx(), 999, { title: "t", content: "c" }, null)).rejects.toMatchObject({ status: 404 });
    expect(await deleteChapter(ctx(), c!.id)).toEqual({ success: "تم حذف الفصل بنجاح" });
    await expect(deleteChapter(ctx(), c!.id)).rejects.toMatchObject({ status: 404 });
  });
});

describe("نتائج الاختبارات", () => {
  async function attempt(over: Partial<typeof assessmentAttempts.$inferInsert> = {}) {
    return (await db.insert(assessmentAttempts).values({ assessmentSlug: "holland", assessmentName: "هولاند", typeCode: "RIA", status: "completed", guestName: "زائر أ", guestEmail: "g@x.test", ...over }).returning())[0]!;
  }

  it("الفلاتر والبحث والترقيم وترتيب الأحدث أولاً", async () => {
    const u = await createUser(db, { name: "سلمى", email: "salma@x.test", phone: "0555" });
    await attempt({ createdAt: new Date("2026-12-10T08:00:00Z") });
    await attempt({ userId: u.id, guestName: null, guestEmail: null, assessmentSlug: "mbti", status: "reviewed", typeCode: null, summaryLevel: "INTJ", createdAt: new Date("2026-12-11T08:00:00Z") });
    await attempt({ status: "viewed", guestName: "100%", createdAt: new Date("2026-11-01T08:00:00Z") });

    const all = await attemptsPage(db, {}, 1);
    expect(all.total).toBe(3);
    expect(all.items.map((a) => a.created_at.format("m-d"))).toEqual(["12-11", "12-10", "11-01"]);
    expect(all.items[0]).toMatchObject({ client_name: "سلمى", client_email: "salma@x.test", client_phone: "0555", has_user: true, type_code: "INTJ" });
    expect(all.items[1]).toMatchObject({ client_name: "زائر أ", has_user: false });

    expect((await attemptsPage(db, { assessment: "mbti" }, 1)).total).toBe(1);
    expect((await attemptsPage(db, { status: "viewed" }, 1)).total).toBe(1);
    expect((await attemptsPage(db, { status: "bogus" }, 1)).total).toBe(0);
    expect((await attemptsPage(db, { from_date: "2026-12-10", to_date: "2026-12-10" }, 1)).total).toBe(1);
    expect((await attemptsPage(db, { from_date: "2026-12-01" }, 1)).total).toBe(2);
    expect((await attemptsPage(db, { search: "salma" }, 1)).total).toBe(1); // بريد المستخدم
    expect((await attemptsPage(db, { search: "سلمى" }, 1)).total).toBe(1);
    expect((await attemptsPage(db, { search: "intj" }, 1)).total).toBe(0); // type_code فقط (لا summary_level)
    expect((await attemptsPage(db, { search: "ria" }, 1)).total).toBe(2);
    expect((await attemptsPage(db, { search: "%" }, 1)).total).toBe(1); // حرفيًا
  });

  it("20 في الصفحة", async () => {
    for (let i = 0; i < 21; i++) await attempt();
    const p2 = await attemptsPage(db, {}, 2);
    expect(p2).toMatchObject({ page: 2, lastPage: 2, total: 21 });
    expect(p2.items).toHaveLength(1);
  });

  it("الإحصاءات: اليوم والأسبوع (من السبت) والشهر والجديد (new+completed)", async () => {
    await attempt({ createdAt: new Date("2026-12-12T05:00:00Z"), status: "new" }); // اليوم
    await attempt({ createdAt: new Date("2026-12-11T05:00:00Z"), status: "completed" }); // الجمعة: الأسبوع الماضي
    await attempt({ createdAt: new Date("2026-12-03T05:00:00Z"), status: "reviewed" }); // هذا الشهر
    await attempt({ createdAt: new Date("2026-11-30T05:00:00Z"), status: "viewed" });
    expect(await attemptStats(db, NOW)).toEqual({ total: 4, today: 1, this_week: 1, this_month: 3, new: 2, reviewed: 1 });
  });

  it("فتح النتيجة الجديدة يجعلها 'تم الاطلاع' والمراجَعة لا تتغير", async () => {
    const a = await attempt();
    expect((await openAttempt(ctx(), a.id))?.status).toBe("viewed");
    expect((await db.select().from(assessmentAttempts))[0]!.status).toBe("viewed");
    const r = await attempt({ status: "reviewed" });
    expect((await openAttempt(ctx(), r.id))?.status).toBe("reviewed");
    const n = await attempt({ status: "new" });
    expect((await openAttempt(ctx(), n.id))?.status).toBe("new");
    expect(await openAttempt(ctx(), 999)).toBeNull();
  });

  it("تحديث: مستشار وملاحظات وحالة، والتحقق", async () => {
    const a = await attempt();
    const c = await createUser(db, { role: "counselor", name: "المستشار" });
    expect(await updateAttempt(ctx(), a.id, { counselor_id: String(c.id), counselor_notes: " ملاحظة ", status: "reviewed" })).toEqual({ success: "تم تحديث البيانات بنجاح" });
    expect((await db.select().from(assessmentAttempts))[0]).toMatchObject({ counselorId: c.id, counselorNotes: "ملاحظة", status: "reviewed" });
    await updateAttempt(ctx(), a.id, { counselor_id: "", counselor_notes: "", status: "viewed" });
    expect((await db.select().from(assessmentAttempts))[0]).toMatchObject({ counselorId: null, counselorNotes: null, status: "viewed" });

    expect((await updateAttempt(ctx(), a.id, { status: "new" })).error).toBeTruthy();
    expect((await updateAttempt(ctx(), a.id, { status: "" })).error).toBeTruthy();
    expect((await updateAttempt(ctx(), a.id, { status: "viewed", counselor_id: "9999" })).error).toBeTruthy();
    expect((await updateAttempt(ctx(), a.id, { status: "viewed", counselor_notes: "x".repeat(5001) })).error).toBeTruthy();
    await expect(updateAttempt(ctx(), 999, { status: "viewed" })).rejects.toMatchObject({ status: 404 });
    expect((await counselorOptions(db)).map((o) => o.name)).toContain("المستشار");
  });

  it("حذف", async () => {
    const a = await attempt();
    expect(await deleteAttempt(ctx(), a.id)).toEqual({ success: "تم حذف المحاولة بنجاح" });
    await expect(deleteAttempt(ctx(), a.id)).rejects.toMatchObject({ status: 404 });
  });

  it("CSV: BOM والعناوين والاقتباس كما في fputcsv، والتصدير يتجاهل البحث", async () => {
    const c = await createUser(db, { role: "counselor", name: "م" });
    await attempt({ guestName: 'علي "الأول"', guestPhone: null, counselorId: c.id, counselorNotes: "a,b" });
    await attempt({ guestName: "x", guestEmail: null, assessmentSlug: "mbti" });
    const csv = attemptsCsv(await attemptsForExport(db, {}));
    expect(csv.startsWith("﻿")).toBe(true);
    const lines = csv.slice(1).trimEnd().split("\n");
    expect(lines[0]).toBe('الرقم,الاسم,"البريد الإلكتروني",الهاتف,الاختبار,النتيجة,الحالة,المستشار,"ملاحظات المستشار",التاريخ');
    expect(csv).toContain('"علي ""الأول"""');
    expect(csv).toContain('"a,b"');
    expect(csv).toContain(",م,");
    expect(csv).toMatch(/,-,-,/); // بلا مستشار: "-" و"-"
    expect((await attemptsForExport(db, { assessment: "mbti" })).length).toBe(1);
  });
});

describe("معالجات HTTP", () => {
  async function req(userId: number | null, fields: Record<string, string | File> = {}, url = "https://app.test/control-panel/x", method = "POST") {
    const cookie = userId ? `${SESSION_COOKIE}=${(await createSession(db, { userId, remember: false } as never)).token}` : "";
    if (method === "GET") return new Request(url, { headers: { cookie } });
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
    const [a] = await db.insert(assessments).values({ name: "A", slug: "a" }).returning();
    const counselor = await createUser(db, { role: "counselor" });
    const upd = { _method: "PUT", name: "B", slug: "a" };
    expect(loc(await assessmentResourceHandler(ctx(), await req(null, upd), String(a!.id), "POST"))).toBe("/auth/access");
    expect(loc(await assessmentResourceHandler(ctx(), await req(counselor.id, upd), String(a!.id), "POST"))).toBe("/");
    expect((await db.select().from(assessments))[0]!.name).toBe("A");
    expect(loc(await chapterResourceHandler(ctx(), await req(counselor.id, { _method: "DELETE" }), "1", "POST"))).toBe("/");
    expect(loc(await attemptsExportHandler(ctx(), await req(counselor.id, {}, "https://app.test/control-panel/attempts/export", "GET")))).toBe("/");
  });

  it("تعديل الاختبار PUT، وخطأ يرجع بالأخطاء، وغير PUT 405", async () => {
    const admin = await createUser(db, { role: "admin" });
    const [a] = await db.insert(assessments).values({ name: "A", slug: "a" }).returning();
    const ok = await assessmentResourceHandler(ctx(), await req(admin.id, { _method: "PUT", name: "B", slug: "a", is_active: "1" }), String(a!.id), "POST");
    expect(loc(ok)).toBe("/control-panel/assessments");
    expect(flashOf(ok).success).toBe("تم تحديث الاختبار بنجاح");
    const bad = await assessmentResourceHandler(ctx(), await req(admin.id, { _method: "PUT", name: "", slug: "a" }), String(a!.id), "POST");
    expect(loc(bad)).toBe(`/control-panel/assessments/${a!.id}/edit`);
    expect(flashOf(bad).errors?.name).toBeTruthy();
    expect((await assessmentResourceHandler(ctx(), await req(admin.id, { name: "C" }), String(a!.id), "POST")).status).toBe(405);
    expect((await assessmentResourceHandler(ctx(), await req(admin.id, { _method: "PUT", name: "x", slug: "x" }), "999", "POST")).status).toBe(404);
    expect((await db.select().from(assessments))[0]!.name).toBe("B");
  });

  it("الأسئلة: حفظ وحذف عبر HTTP", async () => {
    const admin = await createUser(db, { role: "admin" });
    const [a] = await db.insert(assessments).values({ name: "A", slug: "a" }).returning();
    expect(await saveQuestions(ctx(), a!.id, { "questions[1][code]": "Q2", "questions[1][text_ar]": "ب", "questions[1][dimension_key]": "I", "questions[0][code]": "Q1", "questions[0][text_ar]": "س", "questions[0][dimension_key]": "R" })).toEqual({ success: "تم حفظ الأسئلة بنجاح" });
    expect((await adminQuestions(db, a!.id)).map((q) => q.code)).toEqual(["Q1", "Q2"]);
    const [q2] = await db.select().from(assessmentQuestions).where(eq(assessmentQuestions.code, "Q2"));
    await db.delete(assessmentQuestions).where(eq(assessmentQuestions.id, q2!.id));
    const [q] = await db.select().from(assessmentQuestions);
    expect((await questionDeleteHandler(ctx(), await req(admin.id, {}), String(a!.id), String(q!.id), "POST")).status).toBe(405);
    const gone = await questionDeleteHandler(ctx(), await req(admin.id, { _method: "DELETE" }), String(a!.id), String(q!.id), "POST");
    expect(flashOf(gone).success).toBe("تم حذف السؤال");
    expect(await db.select().from(assessmentQuestions)).toHaveLength(0);
    expect((await questionDeleteHandler(ctx(), await req(admin.id, { _method: "DELETE" }), String(a!.id), String(q!.id), "POST")).status).toBe(404);
  });

  it("الفصول: تعديل وحذف عبر HTTP", async () => {
    const admin = await createUser(db, { role: "admin" });
    await createChapter(ctx(), { title: "t", content: "c" }, null);
    const [c] = await adminChapters(db);
    const upd = await chapterResourceHandler(ctx(), await req(admin.id, { _method: "PUT", title: "جديد", content: "c", status: "published" }), String(c!.id), "POST");
    expect(flashOf(upd).success).toBe("تم تحديث الفصل بنجاح");
    expect((await adminChapters(db))[0]!.is_published).toBe(true);
    const del = await chapterResourceHandler(ctx(), await req(admin.id, { _method: "DELETE" }), String(c!.id), "POST");
    expect(flashOf(del).success).toBe("تم حذف الفصل بنجاح");
    expect(await adminChapters(db)).toHaveLength(0);
    expect((await chapterResourceHandler(ctx(), await req(admin.id, { _method: "DELETE" }), String(c!.id), "POST")).status).toBe(404);
  });

  it("التصدير: ملف CSV بترويسات التنزيل ويطبق الفلاتر", async () => {
    const admin = await createUser(db, { role: "admin" });
    await db.insert(assessmentAttempts).values([{ assessmentSlug: "holland", guestName: "a" }, { assessmentSlug: "mbti", guestName: "b" }]);
    const res = await attemptsExportHandler(ctx(), await req(admin.id, {}, "https://app.test/control-panel/attempts/export?assessment=mbti", "GET"));
    expect(res.headers.get("content-type")).toBe("text/csv; charset=UTF-8");
    expect(res.headers.get("content-disposition")).toMatch(/^attachment; filename="assessment_attempts_2026-12-12_12-00-00\.csv"$/);
    const text = await res.text();
    expect(text.trimEnd().split("\n")).toHaveLength(2);
    expect(text).toContain(",b,");
  });
});
