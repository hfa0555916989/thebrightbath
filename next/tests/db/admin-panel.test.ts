import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { adminBookingOf, adminBookingsPage, adminDashboard, adminUsersPage, monthStart, openAttemptCount, weekStart } from "@/db/admin";
import { assessmentAttempts, paymentTransactions } from "@/db/schema";
import { updateClientProfile } from "@/services/profile";
import { createBooking, createConsultant, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

// Saturday 10 Oct 2026, 12:00 Riyadh (UTC+3)
const NOW = new Date("2026-10-10T09:00:00Z");
const riyadh = (iso: string) => new Date(`${iso}+03:00`);

const attempt = (over: Partial<typeof assessmentAttempts.$inferInsert> = {}) =>
  db.insert(assessmentAttempts).values({ assessmentSlug: "holland", assessmentName: "هولاند", status: "completed", typeCode: "RIA", ...over });

describe("حدود الفترات (التوقيت السعودي، الأسبوع يبدأ السبت)", () => {
  it("بداية الأسبوع والشهر", () => {
    expect(weekStart(NOW)).toEqual(riyadh("2026-10-10T00:00:00"));
    expect(weekStart(new Date("2026-10-14T09:00:00Z"))).toEqual(riyadh("2026-10-10T00:00:00")); // Wednesday
    expect(weekStart(new Date("2026-10-09T20:59:00Z"))).toEqual(riyadh("2026-10-03T00:00:00")); // Friday 23:59 Riyadh
    expect(monthStart(NOW)).toEqual(riyadh("2026-10-01T00:00:00"));
  });
});

describe("لوحة تحكم الإدارة", () => {
  it("تعدّ الاختبارات حسب الفترة والعملاء وغير المراجَع", async () => {
    await attempt({ createdAt: riyadh("2026-10-10T00:30:00") }); // today
    await attempt({ createdAt: riyadh("2026-10-09T23:30:00"), status: "viewed" }); // yesterday: last week, this month
    await attempt({ createdAt: riyadh("2026-10-02T12:00:00"), status: "new" }); // this month only
    await attempt({ createdAt: riyadh("2026-09-30T12:00:00"), status: "reviewed" }); // last month
    await createUser(db, { role: "client" });
    await createUser(db, { role: "client" });
    await createUser(db, { role: "admin" });

    const d = await adminDashboard(db, NOW);
    expect(d.totalAttempts).toBe(4);
    expect(d.todayAttempts).toBe(1);
    expect(d.weekAttempts).toBe(1);
    expect(d.monthAttempts).toBe(3);
    expect(d.newAttempts).toBe(2); // "new" and "completed" both count as unreviewed
    expect(d.totalUsers).toBe(2);
    expect(await openAttemptCount(db)).toBe(2);
  });

  it("آخر النتائج (10) باسم العميل أو الزائر، وتوزيع الاختبارات وأكثر أكواد هولاند", async () => {
    const u = await createUser(db, { name: "سارة" });
    await attempt({ userId: u.id, createdAt: riyadh("2026-10-10T11:00:00") });
    await attempt({ guestName: "ضيف", createdAt: riyadh("2026-10-10T10:00:00") });
    await attempt({ createdAt: riyadh("2026-10-10T09:00:00"), typeCode: "SEC" });
    for (let i = 0; i < 10; i++) await attempt({ assessmentSlug: "mbti", assessmentName: "ماييرز", typeCode: "INTJ", createdAt: riyadh("2026-10-01T10:00:00") });

    const d = await adminDashboard(db, NOW);
    expect(d.recentAttempts).toHaveLength(10);
    expect(d.recentAttempts.slice(0, 3).map((a) => a.client_name)).toEqual(["سارة", "ضيف", "زائر"]);
    expect(d.recentAttempts[0]!.created_ago).toBe("منذ ساعة");
    expect(d.assessmentStats).toEqual([
      { assessment_name: "ماييرز", count: 10 },
      { assessment_name: "هولاند", count: 3 },
    ]);
    expect(d.topCodes).toEqual([
      { type_code: "RIA", count: 2 },
      { type_code: "SEC", count: 1 },
    ]);
  });

  it("قاعدة فارغة: أصفار وقوائم فارغة", async () => {
    const d = await adminDashboard(db, NOW);
    expect([d.totalAttempts, d.todayAttempts, d.weekAttempts, d.monthAttempts, d.newAttempts, d.totalUsers]).toEqual([0, 0, 0, 0, 0, 0]);
    expect([d.recentAttempts, d.assessmentStats, d.topCodes]).toEqual([[], [], []]);
  });
});

describe("حجوزات الإدارة", () => {
  it("الأحدث أولًا، 20 في الصفحة، بأسماء العميل والمستشار", async () => {
    const c = await createConsultant(db);
    const u = await createUser(db, { name: "عميل" });
    for (let i = 0; i < 22; i++) await createBooking(db, { consultantId: c.id, userId: u.id, createdAt: new Date(NOW.getTime() - i * 60_000) });

    const p1 = await adminBookingsPage(db, 1, NOW);
    expect(p1.items).toHaveLength(20);
    expect([p1.total, p1.lastPage]).toEqual([22, 2]);
    expect(p1.items[0]!.user.name).toBe("عميل");
    expect(p1.items[0]!.consultant.user.name).toBe(c.user.name);
    expect(p1.items[0]!.id).toBeLessThan(p1.items[1]!.id);
    const p2 = await adminBookingsPage(db, 2, NOW);
    expect(p2.items).toHaveLength(2);
    expect((await adminBookingsPage(db, 0, NOW)).page).toBe(1);
  });

  it("تفاصيل الحجز: العميل والمستشار وأرباح الطرفين وآخر معاملة ناجحة أو مستردة فقط", async () => {
    const c = await createConsultant(db);
    const u = await createUser(db, { phone: "0555" });
    const { booking: b } = await createBooking(db, { consultantId: c.id, userId: u.id, status: "confirmed", paymentStatus: "paid", paidAt: NOW, consultantEarnings: "80.00", adminEarnings: "20.00", consultantNotes: "ملاحظة" });
    const tx = (over: Partial<typeof paymentTransactions.$inferInsert>) =>
      db.insert(paymentTransactions).values({ bookingId: b.id, amount: "100.00", amountCents: 10000, transactionId: `t-${Math.random()}`, ...over }).returning();
    await tx({ status: "failed", transactionId: "failed-one" });
    const [ok] = await tx({ status: "success", transactionId: "bank-1", cardType: "MADA", cardLastFour: "4242", gatewayResponse: { refund_status: "processing" } });

    const found = await adminBookingOf(db, b.id, NOW);
    expect(found?.booking.user.phone).toBe("0555");
    expect(found?.booking.consultant_email).toBe(c.user.email);
    expect(found?.booking.consultant_notes).toBe("ملاحظة");
    expect([found?.booking.consultant_earnings, found?.booking.admin_earnings]).toEqual(["80.00", "20.00"]);
    expect(found?.booking.paid_at?.format("Y-m-d")).toBe("2026-10-10");
    expect(found?.transaction).toMatchObject({ id: ok!.id, transaction_id: "bank-1", status: "success", card_last_four: "4242", refund_status: "processing" });
    expect(await adminBookingOf(db, 99999, NOW)).toBeNull();
  });

  it("حجز بلا معاملة بوابة", async () => {
    const c = await createConsultant(db);
    const u = await createUser(db);
    const { booking: b } = await createBooking(db, { consultantId: c.id, userId: u.id });
    expect((await adminBookingOf(db, b.id, NOW))?.transaction).toBeNull();
  });
});

describe("مستخدمو الإدارة", () => {
  it("الأحدث أولًا مع عدد اختبارات كل مستخدم وعدّادات اليوم والأسبوع والشهر", async () => {
    const today = await createUser(db, { name: "اليوم", createdAt: riyadh("2026-10-10T01:00:00") });
    await createUser(db, { name: "الأسبوع الماضي", createdAt: riyadh("2026-10-05T01:00:00") });
    await createUser(db, { name: "الشهر الماضي", createdAt: riyadh("2026-08-05T01:00:00") });
    await attempt({ userId: today.id });
    await attempt({ userId: today.id });

    const page = await adminUsersPage(db, 1, NOW);
    expect(page.items.map((u) => u.name)).toEqual(["اليوم", "الأسبوع الماضي", "الشهر الماضي"]);
    expect(page.items.map((u) => u.attempts_count)).toEqual([2, 0, 0]);
    expect([page.total, page.today, page.week, page.month]).toEqual([3, 1, 1, 2]);
    expect(page.items[0]!.created_at.format("Y/m/d")).toBe("2026/10/10");
  });

  it("20 في الصفحة", async () => {
    for (let i = 0; i < 21; i++) await createUser(db);
    const p = await adminUsersPage(db, 2, NOW);
    expect([p.items.length, p.lastPage]).toEqual([1, 2]);
  });
});

describe("ملف الإدارة الشخصي", () => {
  it("الحفظ بلا حقل جوال لا يمسح الجوال المخزَّن", async () => {
    const admin = await createUser(db, { role: "admin", phone: "0500000000" });
    const ctx = makeCtx(db);
    const flash = await updateClientProfile(ctx, admin.id, { name: "مدير جديد", email: admin.email }, "token");
    expect(flash.success).toBe("تم تحديث الملف الشخصي بنجاح");
    const { profileOf } = await import("@/db/client");
    const p = await profileOf(db, admin.id);
    expect([p?.name, p?.phone]).toEqual(["مدير جديد", "0500000000"]);
  });
});
