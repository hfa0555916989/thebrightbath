import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { clientDetailsOf, consultantOfUser, earningsOf, panelDashboard, pendingRequestCount, pendingRequests, schedulesOf, sessionsPage } from "@/db/consultantPanel";
import { assessmentAttempts, bookings, consultants, consultantSchedules, users } from "@/db/schema";
import { decide, parseSchedule, updateConsultantProfile, updateNotificationEmail, updateSchedule } from "@/services/consultantPanel";
import { createBooking, createConsultant, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

// Saturday 10 Oct 2026, 12:00 Riyadh.
const NOW = new Date("2026-10-10T09:00:00Z");

describe("المستشار والعدّاد", () => {
  it("يجد سجل المستشار لمستخدمه فقط", async () => {
    const c = await createConsultant(db);
    const client = await createUser(db);
    expect((await consultantOfUser(db, c.user.id))?.id).toBe(c.id);
    expect(await consultantOfUser(db, client.id)).toBeNull();
  });

  it("يعدّ الطلبات المعلقة له وحده", async () => {
    const mine = await createConsultant(db);
    const other = await createConsultant(db);
    const u = await createUser(db);
    await createBooking(db, { consultantId: mine.id, userId: u.id, status: "pending_approval" });
    await createBooking(db, { consultantId: mine.id, userId: u.id, status: "approved" });
    await createBooking(db, { consultantId: other.id, userId: u.id, status: "pending_approval" });
    expect(await pendingRequestCount(db, mine.id)).toBe(1);
    const list = await pendingRequests(db, mine.id, NOW);
    expect(list).toHaveLength(1);
    expect(list[0]!.user.email).toBe(u.email);
  });
});

describe("لوحة المستشار", () => {
  it("جلسات اليوم المؤكدة والقادمة (5) وأرباح الشهر والمكتملة", async () => {
    const c = await createConsultant(db);
    const u = await createUser(db);
    const mk = (over: Partial<typeof bookings.$inferInsert>) => createBooking(db, { consultantId: c.id, userId: u.id, ...over });
    await mk({ bookingDate: "2026-10-10", startTime: "15:00", endTime: "15:30", status: "confirmed" });
    await mk({ bookingDate: "2026-10-10", startTime: "13:00", endTime: "13:30", status: "confirmed" });
    await mk({ bookingDate: "2026-10-10", startTime: "17:00", endTime: "17:30", status: "approved" });
    for (let i = 11; i <= 17; i++) await mk({ bookingDate: `2026-10-${i}`, status: "confirmed" });
    await mk({ bookingDate: "2026-10-03", status: "completed", consultantEarnings: "92.00" });
    await mk({ bookingDate: "2026-10-04", status: "completed", consultantEarnings: "8.50" });
    await mk({ bookingDate: "2026-09-04", status: "completed", consultantEarnings: "1000.00" });

    const d = await panelDashboard(db, c.id, NOW);
    expect(d.todayBookings.map((b) => b.start_time.slice(0, 5))).toEqual(["13:00", "15:00"]);
    expect(d.upcomingBookings).toHaveLength(5);
    expect(d.upcomingBookings[0]!.formatted_date).toBe("2026-10-11");
    expect(d.monthlyEarnings).toBe(100.5);
    expect(d.totalSessions).toBe(3);
  });

  it("الأرباح: الإجمالي للمكتمل فقط وآخر 10 دفعات", async () => {
    const c = await createConsultant(db);
    const u = await createUser(db);
    for (let i = 0; i < 12; i++) await createBooking(db, { consultantId: c.id, userId: u.id, status: "completed", consultantEarnings: "10.00", bookingDate: "2026-02-01" });
    await createBooking(db, { consultantId: c.id, userId: u.id, status: "confirmed", consultantEarnings: "500.00" });
    const e = await earningsOf(db, c.id, NOW);
    expect(e.totalEarnings).toBe(120);
    expect(e.recentPayments).toHaveLength(10);
    expect(e.monthlyData).toEqual([{ month: 2, total: 120 }]);
  });

  it("الجلسات: 15 في الصفحة الأحدث أولاً ولا تظهر جلسات غيره", async () => {
    const c = await createConsultant(db);
    const other = await createConsultant(db);
    const u = await createUser(db);
    for (let i = 0; i < 16; i++) await createBooking(db, { consultantId: c.id, userId: u.id, bookingDate: `2026-10-${String(i + 1).padStart(2, "0")}` });
    await createBooking(db, { consultantId: other.id, userId: u.id });
    const p1 = await sessionsPage(db, c.id, 1, NOW);
    expect(p1.items).toHaveLength(15);
    expect(p1.total).toBe(16);
    expect(p1.items[0]!.formatted_date).toBe("2026-10-16");
    expect((await sessionsPage(db, c.id, 2, NOW)).items).toHaveLength(1);
  });

  it("تفاصيل العميل: نتائج اختباراته، ولا تُعرض حجوزات مستشار آخر", async () => {
    const c = await createConsultant(db);
    const other = await createConsultant(db);
    const u = await createUser(db);
    const { booking } = await createBooking(db, { consultantId: c.id, userId: u.id });
    await db.insert(assessmentAttempts).values({ userId: u.id, assessmentSlug: "mbti", typeCode: "INTJ" });
    const found = await clientDetailsOf(db, c.id, booking.id, NOW);
    expect(found?.assessmentResults).toHaveLength(1);
    expect(found?.booking.user.name).toBe(u.name);
    expect(await clientDetailsOf(db, other.id, booking.id, NOW)).toBeNull();
  });
});

describe("جدول المواعيد", () => {
  it("يقرأ حقول النموذج schedule[يوم][حقل]", () => {
    expect(parseSchedule({ "schedule[0][available]": "1", "schedule[0][start_time]": "08:00", "schedule[0][end_time]": "12:00", "schedule[1][start_time]": "09:00", "schedule[9][available]": "1" })).toEqual({
      0: { available: true, start_time: "08:00", end_time: "12:00" },
      1: { available: false, start_time: "09:00" },
    });
  });

  it("ينشئ الصف عند أول حفظ ثم يحدّثه، والمعطّل غير متاح", async () => {
    const c = await createConsultant(db);
    const ctx = makeCtx(db);
    const flash = await updateSchedule(ctx, c.id, { "schedule[6][available]": "1", "schedule[6][start_time]": "10:00", "schedule[6][end_time]": "14:00", "schedule[0][start_time]": "09:00", "schedule[0][end_time]": "17:00" });
    expect(flash.success).toBe("تم تحديث جدول المواعيد بنجاح");
    await updateSchedule(ctx, c.id, { "schedule[6][start_time]": "11:00", "schedule[6][end_time]": "15:00" });
    const rows = await schedulesOf(db, c.id);
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.day_of_week === 6)).toMatchObject({ is_available: false, start_time: "11:00:00", end_time: "15:00:00" });
    expect(rows.find((r) => r.day_of_week === 0)?.is_available).toBe(false);
  });

  it("وقت غير صحيح يُرفض دون حفظ شيء", async () => {
    const c = await createConsultant(db);
    const flash = await updateSchedule(makeCtx(db), c.id, { "schedule[1][available]": "1", "schedule[1][start_time]": "25:99" });
    expect(flash.error).toBe("وقت غير صحيح");
    expect(await db.select().from(consultantSchedules)).toHaveLength(0);
  });
});

describe("الملف الشخصي والإشعارات", () => {
  it("يحفظ الاسم والجوال في المستخدم والتخصص والبنك في المستشار (كان يفشل في Laravel)", async () => {
    const c = await createConsultant(db);
    const flash = await updateConsultantProfile(makeCtx(db), c.id, c.user.id, { name: "اسم جديد", specialization: "تخصص", phone: "0555", bio: "نبذة", bank_name: "الراجحي", bank_iban: "SA123" });
    expect(flash.success).toBe("تم تحديث الملف الشخصي بنجاح");
    expect((await db.select().from(users).where(eq(users.id, c.user.id)))[0]).toMatchObject({ name: "اسم جديد", phone: "0555" });
    expect((await db.select().from(consultants).where(eq(consultants.id, c.id)))[0]).toMatchObject({ specialization: "تخصص", bio: "نبذة", bankName: "الراجحي", bankIban: "SA123" });
  });

  it("يتحقق من المطلوب والحدود", async () => {
    const c = await createConsultant(db);
    const flash = await updateConsultantProfile(makeCtx(db), c.id, c.user.id, { name: "", specialization: "x", bank_iban: "S".repeat(35) });
    expect(Object.keys(flash.errors!).sort()).toEqual(["bank_iban", "name"]);
  });

  it("بريد الإشعارات: يُحفظ صغيرًا، ويُفرَّغ، ويُرفض الخاطئ", async () => {
    const c = await createConsultant(db);
    const ctx = makeCtx(db);
    expect((await updateNotificationEmail(ctx, c.id, { notification_email: " Alerts@Example.test " })).success).toBe("تم حفظ بريد الإشعارات");
    expect((await consultantOfUser(db, c.user.id))?.notification_email).toBe("alerts@example.test");
    expect((await updateNotificationEmail(ctx, c.id, { notification_email: "bad" })).errors?.notification_email).toBe("البريد الإلكتروني غير صحيح");
    await updateNotificationEmail(ctx, c.id, { notification_email: "" });
    expect((await consultantOfUser(db, c.user.id))?.notification_email).toBeNull();
  });
});

describe("قبول الحجز ورفضه", () => {
  it("القبول يغيّر الحالة ويشعر العميل", async () => {
    const c = await createConsultant(db);
    const { booking } = await createBooking(db, { consultantId: c.id, status: "pending_approval", paymentStatus: "pending" });
    const ctx = makeCtx(db);
    const flash = await decide(ctx, "approve", booking.id, c.user.id);
    expect(flash.success).toMatch(/^تم قبول الحجز/);
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.status).toMatch(/approved|confirmed/);
  });

  it("الرفض يحفظ السبب (أو الافتراضي)", async () => {
    const c = await createConsultant(db);
    const a = await createBooking(db, { consultantId: c.id, status: "pending_approval" });
    const b = await createBooking(db, { consultantId: c.id, status: "pending_approval" });
    const ctx = makeCtx(db);
    expect((await decide(ctx, "reject", a.booking.id, c.user.id, "مشغول")).success).toBe("تم رفض الحجز وإشعار العميل");
    await decide(ctx, "reject", b.booking.id, c.user.id, "");
    const reason = async (id: number) => (await db.select().from(bookings).where(eq(bookings.id, id)))[0]!;
    expect(await reason(a.booking.id)).toMatchObject({ status: "rejected", cancellationReason: "مشغول" });
    expect((await reason(b.booking.id)).cancellationReason).toBe("رفض من قبل المستشار");
  });

  it("حجز ليس بانتظار الموافقة: رسالة خطأ؛ وحجز مستشار آخر يرمي 403", async () => {
    const c = await createConsultant(db);
    const other = await createConsultant(db);
    const done = await createBooking(db, { consultantId: c.id, status: "confirmed" });
    expect((await decide(makeCtx(db), "approve", done.booking.id, c.user.id)).error).toBe("لا يمكن تغيير حالة هذا الحجز");
    const pending = await createBooking(db, { consultantId: c.id, status: "pending_approval" });
    await expect(decide(makeCtx(db), "approve", pending.booking.id, other.user.id)).rejects.toMatchObject({ status: 403 });
  });
});
