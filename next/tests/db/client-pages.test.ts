import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { attemptById, dashboardFor, invoicesPage, pastBookingsPage, profileOf, resultsPage } from "@/db/client";
import { assessmentAttempts, payments, users } from "@/db/schema";
import { authenticate } from "@/db/accounts";
import { createSession } from "@/db/sessions";
import { hashPassword } from "@/lib/auth/password";
import { updateClientProfile } from "@/services/profile";
import { createBooking, createConsultant, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

const NOW = new Date("2026-10-04T09:00:00Z");

const attempt = (userId: number | null, over: Partial<typeof assessmentAttempts.$inferInsert> = {}) =>
  db.insert(assessmentAttempts).values({ userId, assessmentSlug: "holland", assessmentName: "هولاند", typeCode: "RIA", scoresJson: { R: 30 }, answersJson: [5, 4], ...over }).returning().then((r) => r[0]!);

let n = 0;
const payment = (userId: number, bookingId: number, over: Partial<typeof payments.$inferInsert> = {}) =>
  db.insert(payments).values({ paymentId: `PAY-${++n}`, userId, bookingId, amount: "100.00", status: "completed", ...over }).returning().then((r) => r[0]!);

describe("نتائج العميل", () => {
  it("ترتب الأحدث أولاً وتقسّم لصفحات من 10 ولا تعرض نتائج غيره", async () => {
    const me = await createUser(db);
    const other = await createUser(db);
    for (let i = 0; i < 11; i++) await attempt(me.id, { createdAt: new Date(2026, 0, i + 1) });
    await attempt(other.id);
    const first = await resultsPage(db, me.id, 1);
    expect(first.items).toHaveLength(10);
    expect(first.total).toBe(11);
    expect(first.lastPage).toBe(2);
    expect(first.items[0]!.created_at.format("Y-m-d")).toBe("2026-01-11");
    expect((await resultsPage(db, me.id, 2)).items).toHaveLength(1);
  });

  it("تجلب المحاولة بالرقم مع بياناتها", async () => {
    const me = await createUser(db);
    const a = await attempt(me.id);
    expect(await attemptById(db, a.id)).toMatchObject({ user_id: me.id, type_code: "RIA", scores_json: { R: 30 }, answers_json: [5, 4] });
    expect(await attemptById(db, 99999)).toBeNull();
  });
});

describe("الفواتير", () => {
  it("تعرض اسم المستشار وتستثني دفعات غيره", async () => {
    const me = await createUser(db);
    const other = await createUser(db);
    const mine = await createBooking(db, { userId: me.id });
    const theirs = await createBooking(db, { userId: other.id });
    await payment(me.id, mine.booking.id);
    await payment(other.id, theirs.booking.id);
    const page = await invoicesPage(db, me.id, 1);
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ status_label: "مكتمل", booking: { consultant: { user: { name: mine.consultant!.user.name } } } });
  });
});

describe("لوحة العميل", () => {
  it("تحسب الإحصاءات: الاختبارات والجلسات المكتملة والقادمة والمدفوع", async () => {
    const me = await createUser(db);
    const c = await createConsultant(db);
    await attempt(me.id);
    await attempt(me.id);
    const done = await createBooking(db, { userId: me.id, consultantId: c.id, status: "completed", bookingDate: "2026-09-01" });
    await createBooking(db, { userId: me.id, consultantId: c.id, bookingDate: "2026-10-10" });
    await createBooking(db, { userId: me.id, consultantId: c.id, bookingDate: "2026-10-11", status: "rejected" });
    await payment(me.id, done.booking.id, { amount: "150.50" });
    await payment(me.id, done.booking.id, { amount: "40.00", status: "failed" });
    const d = await dashboardFor(db, me.id, NOW);
    expect(d.stats).toEqual({ total_assessments: 2, total_sessions: 1, upcoming_sessions: 1, total_spent: 150.5 });
    expect(d.upcomingBookings).toHaveLength(1);
    expect(d.recentPayments).toHaveLength(2);
  });

  it("تعرض 3 جلسات قادمة فقط لكن تعدّها كلها", async () => {
    const me = await createUser(db);
    const c = await createConsultant(db);
    for (let i = 0; i < 4; i++) await createBooking(db, { userId: me.id, consultantId: c.id, bookingDate: `2026-10-1${i}` });
    const d = await dashboardFor(db, me.id, NOW);
    expect(d.upcomingBookings).toHaveLength(3);
    expect(d.stats.upcoming_sessions).toBe(4);
  });
});

describe("الجلسات السابقة", () => {
  it("تقسّم لصفحات وتشمل المكتمل وما مضى تاريخه فقط", async () => {
    const me = await createUser(db);
    const c = await createConsultant(db);
    for (let i = 0; i < 11; i++) await createBooking(db, { userId: me.id, consultantId: c.id, bookingDate: `2026-08-${String(i + 1).padStart(2, "0")}`, status: "completed" });
    await createBooking(db, { userId: me.id, consultantId: c.id, bookingDate: "2026-10-20" });
    const first = await pastBookingsPage(db, me.id, 1, NOW);
    expect(first.total).toBe(11);
    expect(first.items).toHaveLength(10);
    expect(first.items[0]!.formatted_date).toBe("2026-08-11");
  });
});

describe("تحديث الملف الشخصي", () => {
  const form = (over: Record<string, string> = {}) => ({ name: "اسم جديد", email: "New@Example.test", phone: "0555", ...over });

  it("يحدّث الاسم والبريد (صغيرة) والجوال", async () => {
    const me = await createUser(db);
    const flash = await updateClientProfile(makeCtx(db), me.id, form(), "tok");
    expect(flash.success).toBe("تم تحديث الملف الشخصي بنجاح");
    expect(await profileOf(db, me.id)).toMatchObject({ name: "اسم جديد", email: "new@example.test", phone: "0555" });
  });

  it("يرفض بريداً مستخدماً عند غيره دون حساب حالة الأحرف", async () => {
    const me = await createUser(db);
    await createUser(db, { email: "taken@example.test" });
    const flash = await updateClientProfile(makeCtx(db), me.id, form({ email: "TAKEN@example.test" }), "tok");
    expect(flash.errors?.email).toBe("البريد الإلكتروني مسجل مسبقاً");
    expect(flash.old).toMatchObject({ name: "اسم جديد" });
    expect((await profileOf(db, me.id))!.email).toBe(me.email);
  });

  it("يسمح بإعادة حفظ بريده نفسه", async () => {
    const me = await createUser(db);
    expect((await updateClientProfile(makeCtx(db), me.id, form({ email: me.email.toUpperCase() }), "tok")).success).toBeTruthy();
  });

  it("يتحقق من الحقول: اسم فارغ، بريد خاطئ، جوال طويل", async () => {
    const me = await createUser(db);
    const flash = await updateClientProfile(makeCtx(db), me.id, form({ name: " ", email: "x", phone: "1".repeat(21) }), "tok");
    expect(Object.keys(flash.errors!).sort()).toEqual(["email", "name", "phone"]);
  });

  it("كلمة المرور اختيارية؛ إن وُجدت فثمانية أحرف وتأكيد مطابق", async () => {
    const me = await createUser(db, { password: await hashPassword("old-password"), emailVerifiedAt: NOW });
    expect((await updateClientProfile(makeCtx(db), me.id, form({ password: "short", password_confirmation: "short" }), "tok")).errors?.password).toContain("8");
    expect((await updateClientProfile(makeCtx(db), me.id, form({ password: "long-enough-1", password_confirmation: "different" }), "tok")).errors?.password).toBe("كلمة المرور غير متطابقة");
    expect((await authenticate(db, me.email, "old-password")).ok).toBe(true);
  });

  it("تغيير كلمة المرور يُبقي هذه الجلسة ويُنهي الأخرى", async () => {
    const me = await createUser(db, { password: await hashPassword("old-password"), emailVerifiedAt: NOW });
    const mine = await createSession(db, { userId: me.id, remember: false } as never);
    const other = await createSession(db, { userId: me.id, remember: false } as never);
    const flash = await updateClientProfile(makeCtx(db), me.id, form({ email: me.email, password: "new-password-9", password_confirmation: "new-password-9" }), mine.token);
    expect(flash.success).toBeTruthy();
    expect((await authenticate(db, me.email, "new-password-9")).ok).toBe(true);
    const { getSessionUser } = await import("@/db/sessions");
    expect(await getSessionUser(db, mine.token)).not.toBeNull();
    expect(await getSessionUser(db, other.token)).toBeNull();
    expect((await db.select().from(users).where(eq(users.id, me.id)))[0]!.passwordChangedAt).not.toBeNull();
  });
});
