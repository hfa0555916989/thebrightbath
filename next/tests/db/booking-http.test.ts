import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, consultants } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { bookHandler, cancelHandler, payHandler } from "@/lib/booking-http";
import { decodeFlash } from "@/views/flash";
import { createBooking, createConsultant, createSchedule, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { configureGateway, makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  process.env.APP_URL = "https://app.test";
});

async function post(userId: number | null, path: string, fields: Record<string, string> = {}, headers: Record<string, string> = {}) {
  const cookie = userId ? `${SESSION_COOKIE}=${(await createSession(db, { userId, ip: "1.1.1.1", userAgent: "t", remember: false })).token}` : "";
  return new Request(`https://app.test${path}`, { method: "POST", headers: { cookie, ...headers }, body: new URLSearchParams(fields) });
}
const flashOf = (res: Response) => {
  const raw = res.headers.getSetCookie().find((c) => c.startsWith("bp_flash="));
  return raw ? decodeFlash(decodeURIComponent(raw.split(";")[0]!.slice("bp_flash=".length))) : {};
};
const location = (res: Response) => new URL(res.headers.get("location")!).pathname;

// Saturday 10 Oct 2026 is bookable: far enough in the future for any "today" the test runs.
const future = () => new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10);

async function setup() {
  const c = await createConsultant(db);
  const user = await createUser(db);
  return { c, user };
}

describe("POST /consultations/{id}/book", () => {
  it("الزائر يُحوَّل لتسجيل الدخول", async () => {
    const { c } = await setup();
    const res = await bookHandler(makeCtx(db), await post(null, `/consultations/${c.id}/book`), String(c.id));
    expect(location(res)).toBe("/auth/access");
  });

  it("ينشئ طلب حجز بانتظار الموافقة ويحوّل لصفحة الانتظار", async () => {
    const { c, user } = await setup();
    const date = future();
    const dow = new Date(`${date}T00:00:00Z`).getUTCDay();
    await createSchedule(db, c.id, { dayOfWeek: dow, startTime: "09:00", endTime: "12:00" });
    const ctx = makeCtx(db);
    const res = await bookHandler(ctx, await post(user.id, `/consultations/${c.id}/book`, { booking_date: date, start_time: "10:00", duration: "30", notes: "مرحبا" }), String(c.id));
    const [booking] = await db.select().from(bookings).where(eq(bookings.userId, user.id));
    expect(booking).toMatchObject({ status: "pending_approval", paymentStatus: "pending", clientNotes: "مرحبا", endTime: "10:30:00" });
    expect(location(res)).toBe(`/booking/${booking!.id}/waiting-approval`);
    expect(flashOf(res).success).toBe("تم إرسال طلب الحجز للمستشار. سيتم إشعارك عند الموافقة.");
    expect(ctx.notifier.of("booking_approval_request")).toHaveLength(1);
  });

  it("موعد غير متاح يرجع بخطأ booking ولا ينشئ حجزاً", async () => {
    const { c, user } = await setup();
    const res = await bookHandler(makeCtx(db), await post(user.id, `/consultations/${c.id}/book`, { booking_date: future(), start_time: "10:00", duration: "30" }, { referer: `https://app.test/consultations/${c.id}` }), String(c.id));
    expect(location(res)).toBe(`/consultations/${c.id}`);
    expect(flashOf(res).errors?.booking).toBe("هذا الموعد غير متاح، يرجى اختيار موعد آخر");
    expect(await db.select().from(bookings)).toHaveLength(0);
  });

  it("حقل ناقص أو تاريخ قديم أو مدة غير صحيحة يُرفض", async () => {
    const { c, user } = await setup();
    const ctx = makeCtx(db);
    const missing = await bookHandler(ctx, await post(user.id, "/x", { start_time: "10:00", duration: "30" }), String(c.id));
    expect(flashOf(missing).errors).toHaveProperty("booking_date");
    const past = await bookHandler(ctx, await post(user.id, "/x", { booking_date: "2020-01-01", start_time: "10:00", duration: "30" }), String(c.id));
    expect(flashOf(past).errors).toHaveProperty("booking_date");
    const badDuration = await bookHandler(ctx, await post(user.id, "/x", { booking_date: future(), start_time: "10:00", duration: "45" }), String(c.id));
    expect(flashOf(badDuration).errors).toHaveProperty("duration");
  });

  it("يرفض طلباً من موقع آخر", async () => {
    const { c, user } = await setup();
    const res = await bookHandler(makeCtx(db), await post(user.id, "/x", {}, { origin: "https://evil.test" }), String(c.id));
    expect(res.status).toBe(403);
  });

  it("مستشار غير موجود 404", async () => {
    const { user } = await setup();
    const res = await bookHandler(makeCtx(db), await post(user.id, "/x", { booking_date: future(), start_time: "10:00", duration: "30" }), "99999");
    expect(res.status).toBe(404);
  });
});

describe("DELETE /booking/{id}/cancel", () => {
  const farFuture = () => ({ bookingDate: future() });

  it("يلغي حجز صاحبه ويرجع برسالة نجاح", async () => {
    const user = await createUser(db);
    const { booking } = await createBooking(db, { userId: user.id, ...farFuture(), status: "pending_approval", paymentStatus: "pending" });
    const res = await cancelHandler(makeCtx(db), await post(user.id, `/booking/${booking.id}/cancel`, {}, { referer: "https://app.test/my-bookings" }), String(booking.id));
    expect(location(res)).toBe("/my-bookings");
    expect(flashOf(res).success).toBe("تم إلغاء الحجز بنجاح");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]).toMatchObject({ status: "cancelled", cancellationReason: "إلغاء من قبل العميل" });
  });

  it("حجز غيره 403 ولا يتغير", async () => {
    const owner = await createUser(db);
    const stranger = await createUser(db);
    const { booking } = await createBooking(db, { userId: owner.id, ...farFuture() });
    const res = await cancelHandler(makeCtx(db), await post(stranger.id, "/x"), String(booking.id));
    expect(res.status).toBe(403);
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]?.status).toBe("approved");
  });

  it("داخل مهلة الـ120 دقيقة لا يُلغى", async () => {
    const user = await createUser(db);
    const { booking } = await createBooking(db, { userId: user.id, bookingDate: "2020-01-01" });
    const res = await cancelHandler(makeCtx(db), await post(user.id, "/x"), String(booking.id));
    expect(flashOf(res).errors?.cancel).toBe("لا يمكن إلغاء هذا الحجز");
  });
});

describe("POST /booking/{id}/pay", () => {
  it("بوابة غير مفعّلة: يرجع برسالة", async () => {
    const user = await createUser(db);
    const { booking } = await createBooking(db, { userId: user.id });
    const res = await payHandler(makeCtx(db), await post(user.id, "/x"), String(booking.id));
    expect(flashOf(res).error).toBe("بوابة الدفع غير متاحة حالياً");
  });

  it("حجز غيره 403، وحجز مدفوع يرجع برسالة", async () => {
    await configureGateway(db);
    const owner = await createUser(db);
    const stranger = await createUser(db);
    const { booking } = await createBooking(db, { userId: owner.id });
    expect((await payHandler(makeCtx(db), await post(stranger.id, "/x"), String(booking.id))).status).toBe(403);
    await db.update(bookings).set({ paymentStatus: "paid" }).where(eq(bookings.id, booking.id));
    const res = await payHandler(makeCtx(db), await post(owner.id, "/x"), String(booking.id));
    expect(flashOf(res).error).toBe("تم دفع هذا الحجز مسبقاً");
  });

  it("الزائر يُحوَّل لتسجيل الدخول", async () => {
    const { booking } = await createBooking(db);
    expect(location(await payHandler(makeCtx(db), await post(null, "/x"), String(booking.id)))).toBe("/auth/access");
  });
});
