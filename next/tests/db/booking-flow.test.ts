import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, consultants } from "@/db/schema";
import { createPendingTransaction } from "@/db/payments";
import { getSetting } from "@/db/siteSettings";
import { createBooking, createConsultant, createSchedule, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { configureGateway, fakeGateway, makeCtx, supportAnswer } from "../helpers/payments";
import { handleGatewayCallback } from "@/services/payments";
import { adminNotificationEmail, adminRefund, adminUpdateStatus, approveBooking, cancelByClient, confirmWithoutPayment, paymentsRequired, rejectBooking, requestBooking, saveBookingFlowSettings } from "@/services/bookings";
import { encrypt } from "@/lib/neoleap/crypto";
import { RESOURCE_KEY } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  delete process.env.SUPERVISOR_EMAIL;
});

const NOW = new Date("2026-10-05T08:00:00Z");
const ctxAt = (extra = {}) => makeCtx(db, { now: () => NOW, ...extra });
const status = async (id: number) => (await db.select().from(bookings).where(eq(bookings.id, id)))[0]!;

describe("طلب الحجز", () => {
  async function setup() {
    const consultant = await createConsultant(db, { pricePer30Min: "115.00", pricePer60Min: "200.00" });
    await createSchedule(db, consultant.id); // Saturday 09:00–17:00
    const user = await createUser(db);
    return { consultant, user };
  }
  const request = (consultantId: number, userId: number, over = {}) => ({ userId, consultantId, bookingDate: "2026-10-10", startTime: "10:00", duration: 30, ...over });

  it("ينشئ حجزًا بانتظار الموافقة بالسعر الصحيح ويرسل الإشعارات", async () => {
    const { consultant, user } = await setup();
    process.env.SUPERVISOR_EMAIL = "sup@example.test";
    const ctx = ctxAt();

    const { id } = await requestBooking(ctx, request(consultant.id, user.id, { duration: 60, notes: "ملاحظة" }));

    expect(await status(id)).toMatchObject({ status: "pending_approval", paymentStatus: "pending", price: "200.00", endTime: "11:00:00", clientNotes: "ملاحظة" });
    expect(ctx.notifier.of("booking_approval_request")[0]!.to).toBe(consultant.user.email);
    expect(ctx.notifier.of("admin_booking_request")[0]!.to).toBe("sup@example.test");
    expect(ctx.notifier.of("booking_pending")[0]!.to).toBe(user.email);
  });

  it("موعد محجوز أو خارج الدوام غير متاح", async () => {
    const { consultant, user } = await setup();
    await requestBooking(ctxAt(), request(consultant.id, user.id));
    await expect(requestBooking(ctxAt(), request(consultant.id, user.id))).rejects.toThrow("هذا الموعد غير متاح، يرجى اختيار موعد آخر");
    await expect(requestBooking(ctxAt(), request(consultant.id, user.id, { startTime: "18:00" }))).rejects.toThrow("هذا الموعد غير متاح");
  });

  it.each([
    [{ bookingDate: "2026-10-04" }],
    [{ duration: 45 }],
    [{ startTime: "10:00:00" }],
    [{ notes: "x".repeat(501) }],
  ])("تحقق المدخلات %j", async (over) => {
    const { consultant, user } = await setup();
    await expect(requestBooking(ctxAt(), request(consultant.id, user.id, over))).rejects.toMatchObject({ status: 422 });
  });

  it("بدون بريد إشعارات للإدارة لا يُرسل إيميل الإدارة، وبريد المستشار البديل يُستخدم", async () => {
    const { consultant, user } = await setup();
    await db.update(consultants).set({ notificationEmail: "inbox@example.test" }).where(eq(consultants.id, consultant.id));
    const ctx = ctxAt();
    await requestBooking(ctx, request(consultant.id, user.id));
    expect(ctx.notifier.of("admin_booking_request")).toHaveLength(0);
    expect(ctx.notifier.of("booking_approval_request")[0]!.to).toBe("inbox@example.test");
  });
});

describe("إعدادات تدفق الحجز", () => {
  it("الدفع مطلوب افتراضيًا ويمكن إيقافه، مع أولوية بريد الإدارة", async () => {
    const ctx = ctxAt();
    expect(await paymentsRequired(ctx)).toBe(true);
    expect(await adminNotificationEmail(ctx)).toBeNull();

    process.env.SUPERVISOR_EMAIL = "sup@example.test";
    expect(await adminNotificationEmail(ctx)).toBe("sup@example.test");

    expect(await saveBookingFlowSettings(ctx, { paymentsRequired: false, adminNotificationEmail: " notify@example.test " })).toContain("بدون دفع");
    expect(await paymentsRequired(ctx)).toBe(false);
    expect(await adminNotificationEmail(ctx)).toBe("notify@example.test");

    await saveBookingFlowSettings(ctx, { paymentsRequired: true, adminNotificationEmail: "" });
    expect(await paymentsRequired(ctx)).toBe(true);
    expect(await adminNotificationEmail(ctx)).toBe("sup@example.test");
  });

  it("بريد غير صحيح يُرفض ولا يُحفظ شيء", async () => {
    await expect(saveBookingFlowSettings(ctxAt(), { paymentsRequired: false, adminNotificationEmail: "not-an-email" })).rejects.toThrow("بريد إشعارات الإدارة غير صحيح");
    expect(await getSetting(db, "payments_required", "none")).toBe("none");
  });
});

describe("موافقة المستشار", () => {
  it("بالدفع المطلوب: approved + إيميل للعميل، والموافقة مرتين لا تتكرر", async () => {
    const { booking, consultant } = await createBooking(db, { status: "pending_approval" });
    const ctx = ctxAt();
    expect(await approveBooking(ctx, booking.id, consultant!.user.id)).toBe("approved");
    expect((await status(booking.id)).status).toBe("approved");
    expect(ctx.notifier.of("booking_approval_response")).toMatchObject([{ approved: true }]);
    await expect(approveBooking(ctx, booking.id, consultant!.user.id)).rejects.toThrow("لا يمكن تغيير حالة هذا الحجز");
  });

  it("بدون دفع: يتأكد مباشرة مجانًا ويرسل تأكيدًا للطرفين فقط، مرة واحدة", async () => {
    const ctx = ctxAt();
    await saveBookingFlowSettings(ctx, { paymentsRequired: false });
    const { booking, consultant } = await createBooking(db, { status: "pending_approval" });

    expect(await approveBooking(ctx, booking.id, consultant!.user.id)).toBe("confirmed");
    expect(await status(booking.id)).toMatchObject({ status: "confirmed", paymentStatus: "waived", consultantEarnings: "0.00", adminEarnings: "0.00" });
    expect((await db.select().from(consultants).where(eq(consultants.id, consultant!.id)))[0]!.totalSessions).toBe(1);
    expect(ctx.notifier.of("booking_confirmation").map((n) => [n.audience, n.withPayment])).toEqual([["client", false], ["consultant", false]]);
    expect(ctx.notifier.of("invoice")).toHaveLength(0);

    expect(await confirmWithoutPayment(ctx, booking.id)).toBe(false);
    expect(ctx.notifier.of("booking_confirmation")).toHaveLength(2);
  });

  it("إيقاف الدفع لا يمس حجزًا معتمدًا سابقًا", async () => {
    const { booking } = await createBooking(db, { status: "approved" });
    await saveBookingFlowSettings(ctxAt(), { paymentsRequired: false });
    expect((await status(booking.id)).status).toBe("approved");
  });

  it("مستشار آخر لا يستطيع الموافقة أو الرفض", async () => {
    const { booking } = await createBooking(db, { status: "pending_approval" });
    const other = await createConsultant(db);
    await expect(approveBooking(ctxAt(), booking.id, other.user.id)).rejects.toMatchObject({ status: 403 });
    await expect(rejectBooking(ctxAt(), booking.id, other.user.id)).rejects.toMatchObject({ status: 403 });
  });

  it("الرفض يحفظ السبب (أو الافتراضي) ويُعلم العميل", async () => {
    const a = await createBooking(db, { status: "pending_approval" });
    const ctx = ctxAt();
    await rejectBooking(ctx, a.booking.id, a.consultant!.user.id, "مشغول");
    expect(await status(a.booking.id)).toMatchObject({ status: "rejected", cancellationReason: "مشغول" });
    expect(ctx.notifier.of("booking_approval_response")).toMatchObject([{ approved: false }]);

    const b = await createBooking(db, { status: "pending_approval" });
    await rejectBooking(ctx, b.booking.id, b.consultant!.user.id);
    expect((await status(b.booking.id)).cancellationReason).toBe("رفض من قبل المستشار");
  });
});

/** a confirmed, paid booking with a successful bank transaction */
let seq = 0;
async function paidBooking(over = {}) {
  const n = ++seq;
  const made = await createBooking(db, { status: "approved", ...over });
  await createPendingTransaction(db, { bookingId: made.booking.id, trackId: `TRK${n}`, paymentId: `PID${n}`, amount: 115, customerEmail: null, customerPhone: null, customerIp: "1.1.1.1" });
  await configureGateway(db);
  await handleGatewayCallback(makeCtx(db), {
    paymentId: `PID${n}`,
    trandata: encrypt(JSON.stringify([{ paymentId: `PID${n}`, trackId: `TRK${n}`, amt: "115.00", result: "CAPTURED", transId: `T${n}` }]), RESOURCE_KEY),
  });
  return made;
}

describe("إلغاء العميل", () => {
  it("حجز غير مدفوع: يلغى بدون بوابة ويُعلم المستشار", async () => {
    const { booking } = await createBooking(db, { status: "approved" });
    const gw = fakeGateway(() => ({}));
    const ctx = ctxAt({ fetch: gw.fetch });

    expect(await cancelByClient(ctx, booking.id, booking.userId, [])).toBe("تم إلغاء الحجز بنجاح");
    expect(await status(booking.id)).toMatchObject({ status: "cancelled", cancellationReason: "إلغاء من قبل العميل" });
    expect(gw.calls).toHaveLength(0);
    expect(ctx.notifier.of("booking_status_notice")).toMatchObject([{ audience: "consultant", event: "cancelled_by_client" }]);
  });

  it("مدفوع: يُسترد عبر البوابة، وتختلف الرسالة حسب النتيجة", async () => {
    const { booking } = await paidBooking();
    const gw = fakeGateway(() => supportAnswer({ result: "CAPTURED" }));
    expect(await cancelByClient(ctxAt({ fetch: gw.fetch }), booking.id, booking.userId, ["5.5.5.5"])).toContain("استرداد المبلغ إلى بطاقتك");
    expect((await status(booking.id)).paymentStatus).toBe("refunded");

    const p = await paidBooking();
    const processing = fakeGateway(() => supportAnswer({ result: "PROCESSING" }));
    expect(await cancelByClient(ctxAt({ fetch: processing.fetch }), p.booking.id, p.booking.userId, [])).toContain("قيد المعالجة لدى البنك");
  });

  it("فشل الاسترداد يلغي الحجز ويبقى مدفوعًا", async () => {
    const { booking } = await paidBooking();
    const gw = fakeGateway(() => ({ status: "0" }));
    expect(await cancelByClient(ctxAt({ fetch: gw.fetch }), booking.id, booking.userId, [])).toContain("ستتولى الإدارة استرداد المبلغ");
    expect(await status(booking.id)).toMatchObject({ status: "cancelled", paymentStatus: "paid" });
  });

  it("ليس حجزه أو قبل أقل من ساعتين من الجلسة", async () => {
    const { booking } = await createBooking(db, { status: "approved" });
    const stranger = await createUser(db);
    await expect(cancelByClient(ctxAt(), booking.id, stranger.id, [])).rejects.toMatchObject({ status: 403 });

    const soon = new Date("2026-10-10T06:30:00Z"); // 09:30 Riyadh, session 10:00
    await expect(cancelByClient(makeCtx(db, { now: () => soon }), booking.id, booking.userId, [])).rejects.toThrow("لا يمكن إلغاء هذا الحجز");
  });
});

describe("الإدارة", () => {
  it("إلغاء أو عدم حضور يُعلم الطرفين مرة واحدة، وغيرها لا يرسل شيئًا", async () => {
    const { booking } = await createBooking(db, { status: "confirmed" });
    const ctx = ctxAt();

    await adminUpdateStatus(ctx, booking.id, "cancelled");
    expect(ctx.notifier.of("booking_status_notice").map((n) => [n.audience, n.event])).toEqual([["client", "cancelled_by_admin"], ["consultant", "cancelled_by_admin"]]);
    expect(await status(booking.id)).toMatchObject({ cancellationReason: "إلغاء من الإدارة" });

    await adminUpdateStatus(ctx, booking.id, "cancelled", "ملاحظة");
    expect(ctx.notifier.of("booking_status_notice")).toHaveLength(2);

    const b = await createBooking(db, { status: "confirmed" });
    await adminUpdateStatus(ctx, b.booking.id, "no_show");
    expect(ctx.notifier.of("booking_status_notice").filter((n) => n.event === "no_show")).toHaveLength(2);

    const c = await createBooking(db, { status: "confirmed" });
    const before = ctx.notifier.sent.length;
    await adminUpdateStatus(ctx, c.booking.id, "completed");
    expect(ctx.notifier.sent).toHaveLength(before);
    await expect(adminUpdateStatus(ctx, c.booking.id, "bogus")).rejects.toMatchObject({ status: 422 });
  });

  it("الاسترداد من الإدارة يلغي الحجز ولا يتكرر", async () => {
    const { booking } = await paidBooking();
    const gw = fakeGateway(() => supportAnswer({ result: "CAPTURED" }));
    const ctx = ctxAt({ fetch: gw.fetch });

    expect(await adminRefund(ctx, booking.id, [])).toBe("تم استرداد المبلغ إلى بطاقة العميل وإلغاء الحجز");
    expect(await status(booking.id)).toMatchObject({ status: "cancelled", paymentStatus: "refunded", cancellationReason: "إلغاء واسترداد من الإدارة" });
    expect(ctx.notifier.of("booking_status_notice")).toHaveLength(2);

    await expect(adminRefund(ctx, booking.id, [])).rejects.toThrow("لا يمكن استرداد هذه المعاملة");
    expect(gw.calls).toHaveLength(1);
  });

  it("فشل الاسترداد من البوابة: خطأ ولا إلغاء", async () => {
    const { booking } = await paidBooking();
    const gw = fakeGateway(() => ({ status: "0" }));
    await expect(adminRefund(ctxAt({ fetch: gw.fetch }), booking.id, [])).rejects.toThrow("فشل الاسترداد عبر البوابة");
    expect((await status(booking.id)).status).toBe("confirmed");
  });

  it("حجز بلا معاملة ناجحة لا يُسترد", async () => {
    const { booking } = await createBooking(db);
    await expect(adminRefund(ctxAt(), booking.id, [])).rejects.toThrow("لا يمكن استرداد هذه المعاملة");
  });
});

