import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { adminConsultantOf, adminConsultantsPage, schedulesByDay } from "@/db/adminConsultants";
import { consultants, consultantSchedules, users } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { consultantResourceHandler, toggleActiveHandler } from "@/lib/admin-consultants-http";
import type { PublicStore } from "@/lib/storage/public-store";
import { createConsultant, deleteConsultant, parseSchedules, saveConsultantSchedule, toggleConsultantActive, updateConsultant } from "@/services/adminConsultants";
import { deleteUpload, imageError, storeUpload } from "@/services/uploads";
import { decodeFlash } from "@/views/flash";
import { createBooking, createConsultant as seedConsultant, createUser } from "../helpers/factories";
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
  files = new Map<string, { bytes: Uint8Array; type: string }>();
  async put(path: string, bytes: Uint8Array, type: string) {
    this.files.set(path, { bytes, type });
  }
  async delete(path: string) {
    this.files.delete(path);
  }
}
const png = { name: "me.PNG", type: "image/png", bytes: new Uint8Array([1, 2, 3]) };
const ctxWith = (store = new MemoryStore()) => ({ ctx: makeCtx(db, { uploads: store }), store });

const valid = (over: Record<string, string> = {}) => ({
  name: "د. سارة",
  email: "Sara@Example.com",
  phone: "0555555555",
  password: "secret-pass",
  password_confirmation: "secret-pass",
  specialization: "Career",
  specialization_ar: "الإرشاد المهني",
  bio: "bio",
  bio_ar: "نبذة",
  price_per_30_min: "120",
  price_per_60_min: "220.50",
  experience_years: "5",
  is_active: "1",
  ...over,
});

describe("رفع الملفات العامة", () => {
  it("المسار uploads/folder/40 حرفًا.امتداد، والأنواع الخطرة مرفوضة", async () => {
    const { ctx, store } = ctxWith();
    const path = await storeUpload(ctx, png, "consultants");
    expect(path).toMatch(/^uploads\/consultants\/[A-Za-z0-9]{40}\.png$/);
    expect(store.files.get(path)?.type).toBe("image/png");
    await expect(storeUpload(ctx, { ...png, name: "x.svg" }, "consultants")).rejects.toThrow("نوع الملف غير مسموح");
    await expect(storeUpload(ctx, { ...png, name: "x.php" }, "consultants")).rejects.toThrow();
    await expect(storeUpload(ctx, { ...png, name: "noext" }, "consultants")).rejects.toThrow();
  });

  it("الحذف يتجاهل الروابط الخارجية والمسار الفارغ", async () => {
    const { ctx, store } = ctxWith();
    const path = await storeUpload(ctx, png, "consultants");
    await deleteUpload(ctx, "https://cdn.test/a.png");
    await deleteUpload(ctx, null);
    expect(store.files.size).toBe(1);
    await deleteUpload(ctx, path);
    expect(store.files.size).toBe(0);
  });

  it("قاعدة الصورة: النوع والحجم", () => {
    expect(imageError(png)).toBeNull();
    expect(imageError({ ...png, type: "application/pdf", name: "a.pdf" })).toBe("يجب أن يكون الملف صورة");
    expect(imageError({ ...png, type: "image/svg+xml", name: "a.svg" })).toBe("يجب أن يكون الملف صورة");
    expect(imageError({ ...png, bytes: new Uint8Array(2048 * 1024 + 1) })).toBe("حجم الصورة يجب ألا يتجاوز 2 ميجابايت");
    expect(imageError({ ...png, bytes: new Uint8Array(2048 * 1024) })).toBeNull();
  });
});

describe("إضافة مستشار", () => {
  it("ينشئ حسابًا بدور مستشار وسجلًا مرتبطًا بالصورة وكلمة مرور مشفرة", async () => {
    const { ctx, store } = ctxWith();
    const flash = await createConsultant(ctx, valid(), png);
    expect(flash).toEqual({ success: "تم إضافة المستشار بنجاح" });

    const [u] = await db.select().from(users).where(eq(users.email, "sara@example.com"));
    expect(u).toMatchObject({ role: "counselor", phone: "0555555555", name: "د. سارة" });
    expect(await verifyPassword("secret-pass", u!.password)).toBe(true);
    const [c] = await db.select().from(consultants).where(eq(consultants.userId, u!.id));
    expect(c).toMatchObject({ specialization: "Career", specializationAr: "الإرشاد المهني", pricePer30Min: "120.00", pricePer60Min: "220.50", experienceYears: 5, isActive: true, isFeatured: false });
    expect(store.files.has(c!.photo!)).toBe(true);
  });

  it("الحقول الإلزامية والأسعار والخبرة وكلمة المرور تُرفض مع إعادة المدخلات بدون كلمة المرور", async () => {
    const { ctx, store } = ctxWith();
    const flash = await createConsultant(ctx, { name: "", email: "bad", phone: "", password: "short", password_confirmation: "other", specialization: "", specialization_ar: "", price_per_30_min: "-1", price_per_60_min: "abc", experience_years: "1.5", bio: "keep" }, png);
    expect(Object.keys(flash.errors ?? {}).sort()).toEqual(["email", "experience_years", "name", "password", "phone", "price_per_30_min", "price_per_60_min", "specialization", "specialization_ar"]);
    expect(flash.old).toMatchObject({ bio: "keep" });
    expect(flash.old).not.toHaveProperty("password");
    expect(await db.select().from(users)).toHaveLength(0);
    expect(store.files.size).toBe(0);
  });

  it("كلمة المرور مطلوبة ومؤكدة، والبريد المكرر (بأي حالة أحرف) مرفوض", async () => {
    const { ctx } = ctxWith();
    expect((await createConsultant(ctx, valid({ password: "", password_confirmation: "" }), null)).errors?.password).toBe("كلمة المرور مطلوبة");
    expect((await createConsultant(ctx, valid({ password_confirmation: "nope-nope" }), null)).errors?.password).toBe("كلمة المرور غير متطابقة");
    await createUser(db, { email: "sara@example.com" });
    expect((await createConsultant(ctx, valid(), null)).errors?.email).toBe("البريد الإلكتروني مسجل مسبقاً");
  });

  it("صورة غير صالحة تُرفض ولا يُنشأ شيء", async () => {
    const { ctx } = ctxWith();
    const flash = await createConsultant(ctx, valid(), { ...png, name: "a.svg", type: "image/svg+xml" });
    expect(flash.errors?.photo).toBe("يجب أن يكون الملف صورة");
    expect(await db.select().from(consultants)).toHaveLength(0);
  });

  it("خانة التفعيل غير المؤشرة تعني معطل (كانت في الموقع القديم تعني مفعل دائمًا)", async () => {
    const { ctx } = ctxWith();
    const { is_active: _drop, ...noActive } = valid();
    await createConsultant(ctx, noActive, null);
    expect((await db.select().from(consultants))[0]!.isActive).toBe(false);
  });
});

describe("تعديل مستشار", () => {
  it("يحدّث الحساب والسجل، وكلمة المرور الفارغة لا تتغير، والصورة القديمة تُحذف", async () => {
    const { ctx, store } = ctxWith();
    await createConsultant(ctx, valid(), png);
    const [c0] = await db.select().from(consultants);
    const oldPhoto = c0!.photo!;
    const oldHash = (await db.select().from(users).where(eq(users.id, c0!.userId)))[0]!.password;

    const flash = await updateConsultant(ctx, c0!.id, valid({ name: "اسم جديد", password: "", password_confirmation: "", is_featured: "1", price_per_30_min: "99" }), { ...png, name: "n.jpg", type: "image/jpeg" });
    expect(flash.success).toBe("تم تحديث بيانات المستشار بنجاح");
    const c = (await db.select().from(consultants).where(eq(consultants.id, c0!.id)))[0]!;
    const u = (await db.select().from(users).where(eq(users.id, c0!.userId)))[0]!;
    expect(u.name).toBe("اسم جديد");
    expect(u.password).toBe(oldHash);
    expect(c).toMatchObject({ isFeatured: true, pricePer30Min: "99.00" });
    expect(c.photo).not.toBe(oldPhoto);
    expect(store.files.has(oldPhoto)).toBe(false);
    expect(store.files.has(c.photo!)).toBe(true);
  });

  it("بدون صورة جديدة تبقى القديمة، وكلمة مرور جديدة تُشفَّر، ويمكن التعطيل", async () => {
    const { ctx, store } = ctxWith();
    await createConsultant(ctx, valid(), png);
    const [c0] = await db.select().from(consultants);
    const { is_active: _drop, ...noActive } = valid({ password: "brand-new-pass", password_confirmation: "brand-new-pass" });
    await updateConsultant(ctx, c0!.id, noActive, null);
    const c = (await db.select().from(consultants))[0]!;
    expect(c.photo).toBe(c0!.photo);
    expect(c.isActive).toBe(false);
    expect(store.files.size).toBe(1);
    expect(await verifyPassword("brand-new-pass", (await db.select().from(users).where(eq(users.id, c.userId)))[0]!.password)).toBe(true);
  });

  it("البريد يجب ألا يطابق حسابًا آخر، ويقبل بريده هو", async () => {
    const { ctx } = ctxWith();
    const a = await seedConsultant(db);
    const b = await seedConsultant(db);
    const base = valid({ password: "", password_confirmation: "" });
    expect((await updateConsultant(ctx, a.id, { ...base, email: b.user.email.toUpperCase() }, null)).errors?.email).toBe("البريد الإلكتروني مسجل مسبقاً");
    expect((await updateConsultant(ctx, a.id, { ...base, email: a.user.email }, null)).success).toBeTruthy();
  });

  it("مستشار غير موجود: 404", async () => {
    const { ctx } = ctxWith();
    await expect(updateConsultant(ctx, 9999, valid(), null)).rejects.toMatchObject({ status: 404 });
  });
});

describe("حذف وتفعيل وجدول", () => {
  it("الحذف يزيل الحساب والسجل والجدول والحجوزات والصورة", async () => {
    const { ctx, store } = ctxWith();
    await createConsultant(ctx, valid(), png);
    const [c] = await db.select().from(consultants);
    await db.insert(consultantSchedules).values({ consultantId: c!.id, dayOfWeek: 1, startTime: "09:00", endTime: "12:00", isAvailable: true });
    await createBooking(db, { consultantId: c!.id });

    expect(await deleteConsultant(ctx, c!.id)).toEqual({ success: "تم حذف المستشار بنجاح" });
    expect(await db.select().from(consultants)).toHaveLength(0);
    expect(await db.select().from(consultantSchedules)).toHaveLength(0);
    expect(store.files.size).toBe(0);
    await expect(deleteConsultant(ctx, c!.id)).rejects.toMatchObject({ status: 404 });
  });

  it("التبديل بين التفعيل والتعطيل برسالة كل حالة", async () => {
    const { ctx } = ctxWith();
    const c = await seedConsultant(db, { isActive: true });
    expect((await toggleConsultantActive(ctx, c.id)).success).toBe("تم تعطيل المستشار بنجاح");
    expect((await toggleConsultantActive(ctx, c.id)).success).toBe("تم تفعيل المستشار بنجاح");
    await expect(toggleConsultantActive(ctx, 9999)).rejects.toMatchObject({ status: 404 });
  });

  it("الجدول: يستبدل القديم ويحفظ الأيام المؤشرة المكتملة فقط", async () => {
    const { ctx } = ctxWith();
    const c = await seedConsultant(db);
    await db.insert(consultantSchedules).values({ consultantId: c.id, dayOfWeek: 3, startTime: "08:00", endTime: "09:00", isAvailable: true });
    const form = {
      "schedules[0][day_of_week]": "0", "schedules[0][is_available]": "1", "schedules[0][start_time]": "09:00", "schedules[0][end_time]": "13:00",
      "schedules[1][day_of_week]": "1", "schedules[1][start_time]": "09:00", "schedules[1][end_time]": "13:00", // not ticked
      "schedules[2][day_of_week]": "2", "schedules[2][is_available]": "1", "schedules[2][start_time]": "09:00", // no end
      "schedules[6][day_of_week]": "6", "schedules[6][is_available]": "1", "schedules[6][start_time]": "10:00", "schedules[6][end_time]": "14:30",
    };
    expect((await saveConsultantSchedule(ctx, c.id, form)).success).toBe("تم تحديث جدول المواعيد بنجاح");
    const days = await schedulesByDay(db, c.id);
    expect(Object.keys(days)).toEqual(["0", "6"]);
    expect(days[6]).toMatchObject({ start_time: "10:00:00", end_time: "14:30:00", is_available: true });
  });

  it("الجدول الفارغ مرفوض ولا يمسح القديم، وأيام خارج 0..6 تُتجاهل", async () => {
    const { ctx } = ctxWith();
    const c = await seedConsultant(db);
    await db.insert(consultantSchedules).values({ consultantId: c.id, dayOfWeek: 3, startTime: "08:00", endTime: "09:00", isAvailable: true });
    expect((await saveConsultantSchedule(ctx, c.id, {})).errors).toBeTruthy();
    expect(Object.keys(await schedulesByDay(db, c.id))).toEqual(["3"]);
    expect(parseSchedules({ "schedules[9][day_of_week]": "9", "schedules[9][is_available]": "1" })).toEqual([]);
    await expect(saveConsultantSchedule(ctx, 9999, { "schedules[0][day_of_week]": "0" })).rejects.toMatchObject({ status: 404 });
  });
});

describe("قراءة المستشارين", () => {
  it("الأحدث أولًا 10 في الصفحة بالصورة الكاملة وبيانات الحساب", async () => {
    for (let i = 0; i < 11; i++) await seedConsultant(db, { photo: i === 10 ? "uploads/consultants/a.png" : null });
    const p1 = await adminConsultantsPage(db, 1);
    expect([p1.items.length, p1.total, p1.lastPage]).toEqual([10, 11, 2]);
    expect(p1.items[0]!.photo_url).toBe("/uploads/consultants/a.png");
    expect((await adminConsultantsPage(db, 2)).items).toHaveLength(1);
    const one = await adminConsultantOf(db, p1.items[0]!.id);
    expect(one?.user.email).toMatch(/@/);
    expect(await adminConsultantOf(db, 9999)).toBeNull();
  });
});

describe("معالجات HTTP", () => {
  async function post(userId: number | null, fields: Record<string, string | File>, headers: Record<string, string> = {}) {
    const cookie = userId ? `${SESSION_COOKIE}=${(await createSession(db, { userId, remember: false } as never)).token}` : "";
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, v);
    return new Request("https://app.test/control-panel/consultants/1", { method: "POST", headers: { cookie, ...headers }, body });
  }
  const flashOf = (res: Response) => {
    const raw = res.headers.getSetCookie().find((c) => c.startsWith("bp_flash="));
    return raw ? decodeFlash(decodeURIComponent(raw.split(";")[0]!.slice("bp_flash=".length))) : {};
  };
  const location = (res: Response) => new URL(res.headers.get("location")!).pathname;

  it("الزائر لصفحة الدخول، وغير الأدمن للرئيسية برسالة، ولا يتغير شيء", async () => {
    const c = await seedConsultant(db, { isActive: true });
    const { ctx } = ctxWith();
    expect(location(await consultantResourceHandler(ctx, await post(null, { _method: "DELETE" }), String(c.id), "POST"))).toBe("/auth/access");
    const counselor = await seedConsultant(db);
    const res = await consultantResourceHandler(ctx, await post(counselor.user.id, { _method: "DELETE" }), String(c.id), "POST");
    expect(location(res)).toBe("/");
    expect(flashOf(res).error).toBe("غير مصرح لك بالوصول إلى لوحة التحكم");
    expect(await db.select().from(consultants).where(eq(consultants.id, c.id))).toHaveLength(1);
  });

  it("طلب من موقع آخر 403", async () => {
    const admin = await createUser(db, { role: "admin" });
    const c = await seedConsultant(db);
    const { ctx } = ctxWith();
    expect((await consultantResourceHandler(ctx, await post(admin.id, { _method: "DELETE" }, { origin: "https://evil.test" }), String(c.id), "POST")).status).toBe(403);
    expect(await db.select().from(consultants).where(eq(consultants.id, c.id))).toHaveLength(1);
  });

  it("POST مع _method=DELETE يحذف ويعود للقائمة", async () => {
    const admin = await createUser(db, { role: "admin" });
    const c = await seedConsultant(db);
    const { ctx } = ctxWith();
    const res = await consultantResourceHandler(ctx, await post(admin.id, { _method: "DELETE" }), String(c.id), "POST");
    expect(location(res)).toBe("/control-panel/consultants");
    expect(flashOf(res).success).toBe("تم حذف المستشار بنجاح");
    expect(await db.select().from(consultants)).toHaveLength(0);
  });

  it("POST مع _method=PUT يعدّل برفع صورة، والخطأ يعود لصفحة التعديل بالمدخلات", async () => {
    const admin = await createUser(db, { role: "admin" });
    const c = await seedConsultant(db);
    const { ctx, store } = ctxWith();
    const base = { _method: "PUT", ...valid({ password: "", password_confirmation: "", email: c.user.email }) };

    const ok = await consultantResourceHandler(ctx, await post(admin.id, { ...base, photo: new File([new Uint8Array([9, 9])], "p.png", { type: "image/png" }) }), String(c.id), "POST");
    expect(location(ok)).toBe("/control-panel/consultants");
    expect(flashOf(ok).success).toBe("تم تحديث بيانات المستشار بنجاح");
    expect(store.files.size).toBe(1);

    const bad = await consultantResourceHandler(ctx, await post(admin.id, { ...base, name: "" }), String(c.id), "POST");
    expect(location(bad)).toBe("/control-panel/consultants/" + c.id + "/edit");
    expect(flashOf(bad).errors?.name).toBeTruthy();
    expect(flashOf(bad).old?.phone).toBe("0555555555");
  });

  it("مستشار غير موجود 404، وبدون _method لا شيء (405)", async () => {
    const admin = await createUser(db, { role: "admin" });
    const { ctx } = ctxWith();
    expect((await consultantResourceHandler(ctx, await post(admin.id, { _method: "DELETE" }), "9999", "POST")).status).toBe(404);
    const c = await seedConsultant(db);
    expect((await consultantResourceHandler(ctx, await post(admin.id, {}), String(c.id), "POST")).status).toBe(405);
  });

  it("التبديل يعود للصفحة السابقة", async () => {
    const admin = await createUser(db, { role: "admin" });
    const c = await seedConsultant(db, { isActive: true });
    const { ctx } = ctxWith();
    const res = await toggleActiveHandler(ctx, await post(admin.id, { _method: "PATCH" }, { referer: "https://app.test/control-panel/consultants?page=2" }), String(c.id));
    expect(res.headers.get("location")).toContain("/control-panel/consultants?page=2");
    expect(flashOf(res).success).toBe("تم تعطيل المستشار بنجاح");
    expect((await db.select().from(consultants).where(eq(consultants.id, c.id)))[0]!.isActive).toBe(false);
  });
});
