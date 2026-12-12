import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { bookingWithConsultant, clientBookings, consultantWithSlots, listConsultants, PER_PAGE } from "@/db/consultations";
import { consultants } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createBooking, createConsultant, createSchedule, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

// Sunday 4 Oct 2026 noon (Riyadh); the next Saturday is 10 Oct.
const NOW = new Date("2026-10-04T09:00:00Z");

describe("قائمة المستشارين", () => {
  it("تعرض النشطين فقط: المميز أولاً ثم الأعلى تقييماً", async () => {
    const plain = await createConsultant(db, { rating: "4.0" });
    const best = await createConsultant(db, { rating: "4.9" });
    const featured = await createConsultant(db, { rating: "3.0", isFeatured: true });
    const hidden = await createConsultant(db, { isActive: false, isFeatured: true });

    const page = await listConsultants(db, 1);
    expect(page.items.map((c) => c.id)).toEqual([featured.id, best.id, plain.id]);
    expect(page.items.map((c) => c.id)).not.toContain(hidden.id);
    expect(page.items[0]?.user.name).toBe(featured.user.name);
    expect(page.total).toBe(3);
  });

  it("تقسّم إلى صفحات من 12 وتتجاهل رقم صفحة غير صالح", async () => {
    for (let i = 0; i < PER_PAGE + 1; i++) await createConsultant(db);
    expect((await listConsultants(db, 1)).items).toHaveLength(PER_PAGE);
    const second = await listConsultants(db, 2);
    expect(second.items).toHaveLength(1);
    expect(second.lastPage).toBe(2);
    expect((await listConsultants(db, -4)).page).toBe(1);
  });
});

describe("صفحة المستشار والمواعيد المتاحة", () => {
  it("تعرض مواعيد السبت المتاحة وتستثني المحجوز", async () => {
    const c = await createConsultant(db);
    await createSchedule(db, c.id, { dayOfWeek: 6, startTime: "09:00", endTime: "10:00" });
    await createBooking(db, { consultantId: c.id, userId: (await createUser(db)).id, bookingDate: "2026-10-10", startTime: "09:00", endTime: "09:30", status: "confirmed" });

    const found = await consultantWithSlots(db, c.id, NOW);
    const saturday = found!.availableSlots.find((d) => d.date === "2026-10-10")!;
    expect(saturday.day_name).toBe("السبت");
    expect(saturday.formatted_date).toBe("10/10/2026");
    expect(saturday.slots.map((s) => s.start)).toEqual(["09:30"]);
  });

  it("الحجز الملغي أو المرفوض لا يحجز الموعد", async () => {
    const c = await createConsultant(db);
    await createSchedule(db, c.id, { startTime: "09:00", endTime: "09:30" });
    await createBooking(db, { consultantId: c.id, userId: (await createUser(db)).id, bookingDate: "2026-10-10", startTime: "09:00", endTime: "09:30", status: "cancelled" });
    const found = await consultantWithSlots(db, c.id, NOW);
    expect(found!.availableSlots.find((d) => d.date === "2026-10-10")?.slots).toHaveLength(1);
  });

  it("المستشار غير النشط أو غير الموجود يعطي null (404)", async () => {
    const c = await createConsultant(db);
    await db.update(consultants).set({ isActive: false }).where(eq(consultants.id, c.id));
    expect(await consultantWithSlots(db, c.id, NOW)).toBeNull();
    expect(await consultantWithSlots(db, 99999, NOW)).toBeNull();
  });
});

describe("حجوزات العميل", () => {
  it("تفصل القادمة عن السابقة ولا تعرض حجوزات غيره", async () => {
    const c = await createConsultant(db);
    const me = await createUser(db);
    const other = await createUser(db);
    const future = await createBooking(db, { consultantId: c.id, userId: me.id, bookingDate: "2026-10-10" });
    const old = await createBooking(db, { consultantId: c.id, userId: me.id, bookingDate: "2026-09-01", status: "completed" });
    await createBooking(db, { consultantId: c.id, userId: other.id, bookingDate: "2026-10-11" });
    await createBooking(db, { consultantId: c.id, userId: me.id, bookingDate: "2026-10-12", status: "rejected" });

    const { upcoming, past } = await clientBookings(db, me.id, NOW);
    expect(upcoming.map((b) => b.id)).toEqual([future.booking.id]);
    expect(past.map((b) => b.id)).toEqual([old.booking.id]);
    expect(upcoming[0]?.consultant.user.name).toBe(c.user.name);
  });

  it("تحدد إمكانية الإلغاء من الحالة والمهلة (120 دقيقة)", async () => {
    const c = await createConsultant(db);
    const me = await createUser(db);
    const { booking } = await createBooking(db, { consultantId: c.id, userId: me.id, bookingDate: "2026-10-10", startTime: "10:00" });
    const early = await bookingWithConsultant(db, booking.id, new Date("2026-10-10T04:00:00Z")); // 07:00 Riyadh
    const late = await bookingWithConsultant(db, booking.id, new Date("2026-10-10T06:30:00Z")); // 09:30 Riyadh
    expect(early?.canBeCancelled()).toBe(true);
    expect(late?.canBeCancelled()).toBe(false);
    expect(await bookingWithConsultant(db, 99999, NOW)).toBeNull();
  });
});
