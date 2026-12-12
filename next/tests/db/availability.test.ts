import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { dayOfWeek, isConsultantAvailable, newBookingNumber } from "@/db/bookings";
import { createBooking, createConsultant, createSchedule } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void>;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

// 10 أكتوبر 2026 يوم سبت (6)
const DATE = "2026-10-10";

describe("توفر المستشار", () => {
  it("اليوم من التاريخ كما في PHP date('w')", () => {
    expect(dayOfWeek("2026-10-10")).toBe(6);
    expect(dayOfWeek("2026-10-11")).toBe(0);
  });

  it("بلا جدول لا يتوفر", async () => {
    const c = await createConsultant(db);
    expect(await isConsultantAvailable(db, c.id, DATE, "10:00", "10:30")).toBe(false);
  });

  it("ضمن ساعات الجدول يتوفر، وخارجها لا", async () => {
    const c = await createConsultant(db);
    await createSchedule(db, c.id, { dayOfWeek: 6, startTime: "09:00", endTime: "12:00" });

    expect(await isConsultantAvailable(db, c.id, DATE, "10:00", "10:30")).toBe(true);
    expect(await isConsultantAvailable(db, c.id, DATE, "09:00", "12:00")).toBe(true);
    expect(await isConsultantAvailable(db, c.id, DATE, "08:30", "09:30")).toBe(false);
    expect(await isConsultantAvailable(db, c.id, DATE, "11:45", "12:15")).toBe(false);
    expect(await isConsultantAvailable(db, c.id, "2026-10-11", "10:00", "10:30")).toBe(false); // يوم آخر
  });

  it("جدول معطّل لا يُحتسب", async () => {
    const c = await createConsultant(db);
    await createSchedule(db, c.id, { isAvailable: false });
    expect(await isConsultantAvailable(db, c.id, DATE, "10:00", "10:30")).toBe(false);
  });

  it.each(["pending", "pending_approval", "approved", "confirmed"] as const)("حجز بحالة %s يحجز الوقت", async (status) => {
    const c = await createConsultant(db);
    await createSchedule(db, c.id);
    await createBooking(db, { consultantId: c.id, status, startTime: "10:00", endTime: "10:30" });

    expect(await isConsultantAvailable(db, c.id, DATE, "10:00", "10:30")).toBe(false);
    expect(await isConsultantAvailable(db, c.id, DATE, "10:15", "10:45")).toBe(false); // تداخل جزئي
    expect(await isConsultantAvailable(db, c.id, DATE, "09:45", "10:45")).toBe(false); // يحتويه
    expect(await isConsultantAvailable(db, c.id, DATE, "11:00", "11:30")).toBe(true);
  });

  it.each(["cancelled", "rejected", "completed", "no_show"] as const)("حجز بحالة %s لا يحجز الوقت", async (status) => {
    const c = await createConsultant(db);
    await createSchedule(db, c.id);
    await createBooking(db, { consultantId: c.id, status });

    expect(await isConsultantAvailable(db, c.id, DATE, "10:00", "10:30")).toBe(true);
  });

  it("حدود التداخل شاملة كما في النظام الحالي: جلسة تبدأ لحظة انتهاء أخرى تُعدّ تعارضًا", async () => {
    const c = await createConsultant(db);
    await createSchedule(db, c.id);
    await createBooking(db, { consultantId: c.id, startTime: "10:00", endTime: "10:30" });

    expect(await isConsultantAvailable(db, c.id, DATE, "10:30", "11:00")).toBe(false);
  });

  it("حجز مستشار آخر لا يؤثر", async () => {
    const a = await createConsultant(db);
    const b = await createConsultant(db);
    await createSchedule(db, a.id);
    await createBooking(db, { consultantId: b.id });

    expect(await isConsultantAvailable(db, a.id, DATE, "10:00", "10:30")).toBe(true);
  });
});

describe("رقم الحجز", () => {
  it("يبدأ بـ BK- ويتكون من أحرف كبيرة وأرقام", () => {
    expect(newBookingNumber()).toMatch(/^BK-[0-9A-F]{13}$/);
    expect(newBookingNumber()).not.toBe(newBookingNumber());
  });
});
