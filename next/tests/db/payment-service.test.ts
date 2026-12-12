import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, paymentTransactions, payments } from "@/db/schema";
import { createPendingTransaction } from "@/db/payments";
import { encrypt } from "@/lib/neoleap/crypto";
import { createBooking, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { configureGateway, fakeGateway, makeCtx, RESOURCE_KEY, supportAnswer, TOKEN_OK } from "../helpers/payments";
import { UserFacingError } from "@/services/context";
import { createPaymentForBooking, handleGatewayCallback, reconcilePending, refundBooking, testConnection } from "@/services/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  await configureGateway(db);
});

const IPS = ["203.0.113.9", "10.0.0.1"];

describe("بدء الدفع", () => {
  it("يطلب صفحة الدفع بالحقول الصحيحة ويسجل معاملة معلقة", async () => {
    const { booking } = await createBooking(db);
    const gw = fakeGateway(TOKEN_OK);
    const ctx = makeCtx(db, { fetch: gw.fetch });

    const url = await createPaymentForBooking(ctx, { bookingId: booking.id, userId: booking.userId, ips: IPS });

    expect(url).toBe("https://bank.test/pay?PaymentID=100201935166561122");
    const [call] = gw.calls;
    expect(call.url).toBe("https://bank.test/token");
    expect(call.body[0].id).toBe("TP1");
    expect(call.body[0].responseURL).toMatch(/\/payment\/neoleap\/response$/);
    expect(call.body[0].errorURL).toMatch(/\/payment\/neoleap\/error$/);
    expect(call.plain).toMatchObject({ amt: "115.00", action: "1", currencyCode: "682", id: "TP1", password: "secret-pass", udf1: String(booking.id), langid: "ar" });
    expect(call.plain.trackId).toMatch(/^\d+$/);
    expect(call.headers["X-FORWARDED-FOR"]).toBe("203.0.113.9,10.0.0.1");

    const tx = (await db.select().from(paymentTransactions))[0]!;
    expect(tx).toMatchObject({ orderId: "100201935166561122", transactionId: call.plain.trackId, amountCents: 11500, status: "pending", bookingId: booking.id });
    expect(tx.gatewayResponse).toMatchObject({ customer_ip: "203.0.113.9", track_id: call.plain.trackId });
  });

  it("رسالة خطأ البوابة تظهر ولا تُسجَّل معاملة", async () => {
    const { booking } = await createBooking(db);
    const gw = fakeGateway(() => [{ status: "0", error: "IPAY0100124" }]);

    await expect(createPaymentForBooking(makeCtx(db, { fetch: gw.fetch }), { bookingId: booking.id, userId: booking.userId, ips: IPS })).rejects.toThrow(
      "تعذر بدء عملية الدفع (IPAY0100124)",
    );
    expect(await db.select().from(paymentTransactions)).toHaveLength(0);
  });

  it.each([
    ["بوابة غير مفعلة", async () => configureGateway(db, { isActive: false }), {}, "بوابة الدفع غير متاحة حالياً"],
    ["حجز غيري", async () => {}, { other: true }, "غير مصرح"],
    ["قبل موافقة المستشار", async () => {}, { status: "pending_approval" as const }, "لا يمكن الدفع لهذا الحجز قبل موافقة المستشار"],
    ["مدفوع مسبقاً", async () => {}, { paymentStatus: "paid" as const, status: "confirmed" as const }, "تم دفع هذا الحجز مسبقاً"],
  ])("يرفض: %s", async (_name, setup, over, message) => {
    await setup();
    const { booking } = await createBooking(db, over as object);
    const gw = fakeGateway(TOKEN_OK);
    const userId = "other" in over ? (await createUser(db)).id : booking.userId;

    await expect(createPaymentForBooking(makeCtx(db, { fetch: gw.fetch }), { bookingId: booking.id, userId, ips: IPS })).rejects.toThrow(new UserFacingError(message).message);
    expect(gw.calls).toHaveLength(0);
  });
});

describe("اختبار الاتصال", () => {
  it("ينجح ولا يسجل معاملة", async () => {
    const gw = fakeGateway(TOKEN_OK);
    const result = await testConnection(makeCtx(db, { fetch: gw.fetch }), IPS);
    expect(result.success).toBe(true);
    expect(gw.calls[0].plain).toMatchObject({ amt: "1.00" });
    expect(gw.calls[0].plain.trackId).toMatch(/^9\d{12}$/);
    expect(await db.select().from(paymentTransactions)).toHaveLength(0);
  });

  it("يعيد رسالة الخطأ، وبدون بيانات يطلب إكمالها", async () => {
    const bad = fakeGateway(() => [{ status: "0", error: "E1" }]);
    expect(await testConnection(makeCtx(db, { fetch: bad.fetch }), IPS)).toEqual({ success: false, message: "تعذر بدء عملية الدفع (E1)" });
    await resetDb(db);
    expect((await testConnection(makeCtx(db), IPS)).message).toBe("أكمل جميع حقول الربط أولاً");
  });
});

async function pendingPayment(over: Record<string, unknown> = {}) {
  const { booking, consultant } = await createBooking(db, over);
  const tx = await createPendingTransaction(db, { bookingId: booking.id, trackId: "TRK1", paymentId: "PID1", amount: 115, customerEmail: "c@x.test", customerPhone: null, customerIp: "1.2.3.4" });
  return { booking, consultantId: consultant!.id, tx };
}

const bankResult = (over: Record<string, unknown> = {}) => ({
  paymentId: "PID1",
  trandata: encrypt(JSON.stringify([{ paymentId: "PID1", trackId: "TRK1", amt: "115.00", result: "CAPTURED", transId: "T9", ...over }]), RESOURCE_KEY),
});

describe("نتيجة الدفع من البنك", () => {
  it("دفع ناجح يؤكد الحجز ويرسل الإيميلات الأربعة مرة واحدة", async () => {
    const { booking } = await pendingPayment();
    const ctx = makeCtx(db);

    const first = await handleGatewayCallback(ctx, bankResult());
    expect(first.kind).toBe("success");
    const again = await handleGatewayCallback(ctx, bankResult());
    expect(again.kind).toBe("already_success");

    const [row] = await db.select().from(bookings).where(eq(bookings.id, booking.id));
    expect(row).toMatchObject({ status: "confirmed", paymentStatus: "paid" });
    expect(await db.select().from(payments)).toHaveLength(1);
    expect(ctx.notifier.sent.map((n) => n.type).sort()).toEqual(["booking_confirmation", "booking_confirmation", "consultant_earnings", "invoice"]);
  });

  it("فشل إرسال الإيميل لا يلغي الدفع", async () => {
    const { booking } = await pendingPayment();
    const ctx = makeCtx(db);
    ctx.notifier.failWith = new Error("resend down");

    expect((await handleGatewayCallback(ctx, bankResult())).kind).toBe("success");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.paymentStatus).toBe("paid");
  });

  it("مبلغ مختلف أو مفتاح خاطئ لا يؤكد الحجز", async () => {
    const { booking } = await pendingPayment();
    const ctx = makeCtx(db);

    expect((await handleGatewayCallback(ctx, bankResult({ amt: "1.00" }))).kind).toBe("failed");
    expect((await handleGatewayCallback(ctx, { trandata: encrypt("[{}]", "x".repeat(32)), paymentId: "PID1" })).kind).toBe("rejected");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.paymentStatus).toBe("pending");
    expect(ctx.notifier.sent).toHaveLength(0);
  });
});

describe("الاسترداد", () => {
  async function paidBooking() {
    const p = await pendingPayment();
    await handleGatewayCallback(makeCtx(db), bankResult());
    return p;
  }

  it("استرداد ناجح: طلب action 2 بالقيم الصحيحة ويصبح الحجز مستردًا", async () => {
    const { booking } = await paidBooking();
    const gw = fakeGateway(() => supportAnswer({ paymentId: "PID1", result: "CAPTURED", transId: "R1" }));

    expect(await refundBooking(makeCtx(db, { fetch: gw.fetch }), booking.id, "سبب", ["9.9.9.9"])).toBe("refunded");

    expect(gw.calls[0].plain).toMatchObject({ action: "2", udf5: "TRANID", transId: "T9", amt: "115.00", currencyCode: "682" });
    expect(gw.calls[0].headers["X-FORWARDED-FOR"]).toBe("9.9.9.9");
    const tx = (await db.select().from(paymentTransactions))[0]!;
    expect(tx.status).toBe("refunded");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.paymentStatus).toBe("refunded");
    expect((await db.select().from(payments))[0]).toMatchObject({ status: "refunded", refundAmount: "115.00", refundReason: "سبب" });
  });

  it("لا يُسترد مرتين", async () => {
    const { booking } = await paidBooking();
    const gw = fakeGateway(() => supportAnswer({ paymentId: "PID1", result: "CAPTURED" }));
    const ctx = makeCtx(db, { fetch: gw.fetch });

    await refundBooking(ctx, booking.id, "a");
    expect(await refundBooking(ctx, booking.id, "b")).toBe("refunded");
    expect(gw.calls).toHaveLength(1);
  });

  it("مدى PROCESSING: يبقى مدفوعًا والحالة processing", async () => {
    const { booking } = await paidBooking();
    const gw = fakeGateway(() => supportAnswer({ result: "PROCESSING" }));

    expect(await refundBooking(makeCtx(db, { fetch: gw.fetch }), booking.id, "x")).toBe("processing");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.paymentStatus).toBe("paid");
    expect((await db.select().from(paymentTransactions))[0]!.gatewayResponse).toMatchObject({ refund_status: "processing" });
  });

  it("فشل الاسترداد: يبقى مدفوعًا ويسجل failed، ويمكن المحاولة لاحقًا", async () => {
    const { booking } = await paidBooking();
    const bad = fakeGateway(() => ({ status: "0" }));

    expect(await refundBooking(makeCtx(db, { fetch: bad.fetch }), booking.id, "x")).toBe("failed");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.paymentStatus).toBe("paid");

    const good = fakeGateway(() => supportAnswer({ result: "CAPTURED" }));
    expect(await refundBooking(makeCtx(db, { fetch: good.fetch }), booking.id, "x")).toBe("refunded");
  });

  it("بدون معاملة مدفوعة: failed وبدون اتصال بالبوابة", async () => {
    const { booking } = await createBooking(db);
    const gw = fakeGateway(() => ({}));
    expect(await refundBooking(makeCtx(db, { fetch: gw.fetch }), booking.id, "x")).toBe("failed");
    expect(gw.calls).toHaveLength(0);
  });
});

describe("الاستعلام الدوري payments:reconcile", () => {
  const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);
  const ageTx = (minutes: number) => db.update(paymentTransactions).set({ createdAt: ago(minutes) });

  it("CAPTURED يؤكد الحجز مع الإيميلات، وطلب action 8 صحيح", async () => {
    const { booking } = await pendingPayment();
    await ageTx(30);
    const gw = fakeGateway(() => supportAnswer({ paymentId: "PID1", result: "CAPTURED", amt: "115.00", transId: "T9" }));
    const ctx = makeCtx(db, { fetch: gw.fetch });

    expect(await reconcilePending(ctx)).toBe(1);
    expect(gw.calls[0].plain).toMatchObject({ action: "8", udf5: "PaymentID", transId: "PID1", trackId: "TRK1", amt: "115.00" });
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.status).toBe("confirmed");
    expect(ctx.notifier.of("invoice")).toHaveLength(1);
  });

  it("NOT CAPTURED يُفشل المعاملة، وغير الواضح يبقى معلقًا", async () => {
    await pendingPayment();
    await ageTx(30);
    const failing = fakeGateway(() => supportAnswer({ paymentId: "PID1", result: "NOT CAPTURED", amt: "115.00" }));
    expect(await reconcilePending(makeCtx(db, { fetch: failing.fetch }))).toBe(1);
    expect((await db.select().from(paymentTransactions))[0]!.status).toBe("failed");

    await resetDb(db);
    await configureGateway(db);
    await pendingPayment();
    await ageTx(30);
    const unclear = fakeGateway(() => supportAnswer({ paymentId: "PID1", result: "INITIALIZED" }));
    expect(await reconcilePending(makeCtx(db, { fetch: unclear.fetch }))).toBe(0);
    expect((await db.select().from(paymentTransactions))[0]!.status).toBe("pending");
  });

  it("المعاملات الحديثة (أقل من 15 دقيقة) والقديمة جدًا لا تُستعلم", async () => {
    await pendingPayment();
    await ageTx(5);
    const gw = fakeGateway(() => supportAnswer({ result: "CAPTURED", amt: "115.00" }));
    expect(await reconcilePending(makeCtx(db, { fetch: gw.fetch }))).toBe(0);

    await ageTx(3 * 24 * 60);
    expect(await reconcilePending(makeCtx(db, { fetch: gw.fetch }))).toBe(0);
    expect(gw.calls).toHaveLength(0);
  });

  it("إجابة لمعاملة أخرى تُتجاهل", async () => {
    await pendingPayment();
    await ageTx(30);
    const gw = fakeGateway(() => supportAnswer({ paymentId: "OTHER", result: "CAPTURED", amt: "115.00" }));
    expect(await reconcilePending(makeCtx(db, { fetch: gw.fetch }))).toBe(0);
  });
});

