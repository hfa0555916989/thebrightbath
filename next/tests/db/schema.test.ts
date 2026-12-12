import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, consultants, paymentSettings, users } from "@/db/schema";
import { createBooking, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void>;

beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

describe("المخطط", () => {
  it("كل جداول التطبيق موجودة", async () => {
    const result = await db.execute<{ table_name: string }>(
      sql`select table_name from information_schema.tables where table_schema = 'public' order by 1`,
    );
    const names = result.rows.map((r: { table_name: string }) => r.table_name);

    for (const expected of [
      "users", "login_codes", "consultants", "consultant_schedules", "bookings", "payments", "payment_transactions",
      "payment_settings", "video_calls", "video_call_messages", "assessments", "assessment_questions",
      "assessment_attempts", "analysis_models", "book_chapters", "contact_messages", "content_items", "site_settings",
    ]) {
      expect(names).toContain(expected);
    }
  });

  it("البريد فريد دون حساسية لحالة الأحرف", async () => {
    await createUser(db, { email: "Sara@Example.com" });
    await expect(createUser(db, { email: "sara@example.com" })).rejects.toThrow();
  });

  it("الدور الافتراضي client وحالة الحجز الافتراضية pending_approval", async () => {
    const user = await createUser(db);
    expect(user.role).toBe("client");

    const { booking } = await createBooking(db, { status: undefined });
    expect(booking.status).toBe("pending_approval");
    expect(booking.paymentStatus).toBe("pending");
  });

  it("حالة حجز غير معروفة تُرفض", async () => {
    await expect(createBooking(db, { status: "bogus" as never })).rejects.toThrow();
  });

  it("حالة 'waived' مقبولة لحالة دفع الحجز (الجلسات بدون دفع)", async () => {
    const { booking } = await createBooking(db, { paymentStatus: "waived" });
    expect(booking.paymentStatus).toBe("waived");
  });

  it("رقم الحجز فريد", async () => {
    const { booking, consultant, user } = await createBooking(db);
    await expect(
      db.insert(bookings).values({
        bookingNumber: booking.bookingNumber,
        userId: user!.id,
        consultantId: consultant!.id,
        bookingDate: "2026-10-11",
        startTime: "10:00",
        endTime: "10:30",
        price: "115.00",
      }),
    ).rejects.toThrow();
  });

  it("المبالغ تُخزَّن بهللتين والتاريخ والوقت كنصوص", async () => {
    const { booking } = await createBooking(db, { price: "115" });
    expect(booking.price).toBe("115.00");
    expect(booking.bookingDate).toBe("2026-10-10");
    expect(booking.startTime).toBe("10:00:00");
  });

  it("حذف المستخدم يحذف مستشاره وحجوزاته (cascade)", async () => {
    const { booking, user } = await createBooking(db);
    await db.delete(users).where(eq(users.id, user!.id));

    expect(await db.select().from(bookings).where(eq(bookings.id, booking.id))).toHaveLength(0);
  });

  it("قيم المستشار الافتراضية: سعر 115 وتقييم 5.0 وعمولة غير محددة", async () => {
    const { consultant } = await createBooking(db);
    const [row] = await db.select().from(consultants).where(eq(consultants.id, consultant!.id));
    expect(row).toMatchObject({ pricePer30Min: "115.00", pricePer60Min: "200.00", rating: "5.0", commissionRate: null, isActive: true });
  });

  it("صف إعدادات واحد لكل بوابة", async () => {
    await db.insert(paymentSettings).values({ gateway: "neoleap" });
    await expect(db.insert(paymentSettings).values({ gateway: "neoleap" })).rejects.toThrow();
  });

  it("الاتجاه الزمني: الأوقات تُخزَّن بتوقيت UTC وتعود كما هي", async () => {
    const moment = new Date("2026-10-10T07:00:00Z");
    const { booking } = await createBooking(db, { paidAt: moment });
    expect(booking.paidAt?.toISOString()).toBe("2026-10-10T07:00:00.000Z");
  });
});
