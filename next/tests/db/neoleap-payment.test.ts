import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, consultants, paymentTransactions, payments } from "@/db/schema";
import {
  applyInquiryResult,
  claimRefund,
  confirmBookingPayment,
  createPendingTransaction,
  findPendingForReconcile,
  findRefundableTransaction,
  processGatewayCallback,
  recordRefundOutcome,
} from "@/db/payments";
import { encrypt } from "@/lib/neoleap/crypto";
import { createBooking, createConsultant } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";

// نفس ثوابت NeoleapPaymentTest.php
const KEY = "0123456789abcdef0123456789abcdef";
const PAYMENT_ID = "600200000000000001";
const TRACK_ID = "1260101120000";

let db: Db;
let close: () => Promise<void>;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

const captured = () => ({
  paymentId: PAYMENT_ID,
  trackId: TRACK_ID,
  result: "CAPTURED",
  amt: "115.00",
  transId: "201935166561122",
  card: "************1112",
  cardType: "MADA",
});

const redirect = (result: object, key = KEY) => ({ paymentid: PAYMENT_ID, trandata: encrypt(JSON.stringify([result]), key) });

/** حجز موافَق عليه (بانتظار الدفع) + معاملة معلّقة، كما في bookingAwaitingResult() */
async function awaitingResult(bookingOver: Parameters<typeof createBooking>[1] = {}) {
  const { booking, consultant, user } = await createBooking(db, bookingOver);
  const transaction = await createPendingTransaction(db, {
    bookingId: booking.id,
    trackId: TRACK_ID,
    paymentId: PAYMENT_ID,
    amount: 115,
    customerEmail: "c@example.test",
    customerPhone: null,
    customerIp: "203.0.113.7",
  });
  return { booking, consultant, user, transaction };
}

const reload = async (id: number) => (await db.select().from(bookings).where(eq(bookings.id, id)))[0]!;
const onlyTransaction = async () => (await db.select().from(paymentTransactions))[0]!;

async function expectStillUnpaid(bookingId: number) {
  const booking = await reload(bookingId);
  expect(booking.status).toBe("approved");
  expect(booking.paymentStatus).toBe("pending");
  expect(await db.select().from(payments)).toHaveLength(0);
}

describe("نتيجة CAPTURED", () => {
  it("تؤكد الحجز وتسجل الدفعة والأرباح وعدد جلسات المستشار", async () => {
    const { booking, consultant } = await awaitingResult();

    const result = await processGatewayCallback(db, redirect(captured()), KEY);
    expect(result).toMatchObject({ kind: "success", confirmation: "confirmed" });

    const after = await reload(booking.id);
    expect(after).toMatchObject({ status: "confirmed", paymentStatus: "paid", consultantEarnings: "92.00", adminEarnings: "23.00", paymentMethod: "neoleap" });
    expect(after.paidAt).not.toBeNull();

    const [row] = await db.select().from(consultants).where(eq(consultants.id, consultant!.id));
    expect(row!.totalSessions).toBe(1);

    const [payment] = await db.select().from(payments);
    expect(payment).toMatchObject({ status: "completed", gateway: "neoleap", gatewayTransactionId: "201935166561122", cardLastFour: "1112", amount: "115.00" });

    const transaction = await onlyTransaction();
    expect(transaction).toMatchObject({ status: "success", cardLastFour: "1112", transactionId: "201935166561122" });
  });

  it("تُستخدم عمولة المستشار الخاصة إن وُجدت", async () => {
    const consultant = await createConsultant(db, { commissionRate: "30.00" });
    await awaitingResult({ consultantId: consultant.id });

    await processGatewayCallback(db, redirect(captured()), KEY);

    const [after] = await db.select().from(bookings);
    expect(after).toMatchObject({ consultantEarnings: "80.50", adminEarnings: "34.50" });
  });

  it("النتيجة المكررة تُعالج مرة واحدة فقط", async () => {
    const { booking, consultant } = await awaitingResult();

    await processGatewayCallback(db, redirect(captured()), KEY);
    const again = await processGatewayCallback(db, redirect(captured()), KEY);

    expect(again.kind).toBe("already_success");
    expect(await db.select().from(payments)).toHaveLength(1);
    const [row] = await db.select().from(consultants).where(eq(consultants.id, consultant!.id));
    expect(row!.totalSessions).toBe(1);
    expect((await reload(booking.id)).status).toBe("confirmed");
  });

  it("إشعار البنك والتحويل من المتصفح في نفس اللحظة يؤكدان مرة واحدة", async () => {
    const { consultant } = await awaitingResult();

    const results = await Promise.all([
      processGatewayCallback(db, redirect(captured()), KEY),
      processGatewayCallback(db, redirect(captured()), KEY),
    ]);

    expect(results.map((r) => r.kind).sort()).toEqual(["already_success", "success"]);
    expect(await db.select().from(payments)).toHaveLength(1);
    const [row] = await db.select().from(consultants).where(eq(consultants.id, consultant!.id));
    expect(row!.totalSessions).toBe(1);
  });

  it("دفع وصل لحجز أُلغي في الأثناء يُسجَّل ولا يؤكد الجلسة", async () => {
    const { booking, consultant } = await awaitingResult({ status: "cancelled" });

    const result = await processGatewayCallback(db, redirect(captured()), KEY);

    expect(result).toMatchObject({ kind: "success", confirmation: "recorded_only" });
    const after = await reload(booking.id);
    expect(after).toMatchObject({ status: "cancelled", paymentStatus: "paid" });
    expect(await db.select().from(payments)).toHaveLength(1);
    const [row] = await db.select().from(consultants).where(eq(consultants.id, consultant!.id));
    expect(row!.totalSessions).toBe(0);
  });
});

describe("رفض ما لا يُوثق به", () => {
  it("نتيجة مشفرة بمفتاح آخر", async () => {
    const { booking } = await awaitingResult();
    const result = await processGatewayCallback(db, redirect(captured(), "ATTACKERKEYATTACKERKEYATTACKER12"), KEY);

    expect(result.kind).toBe("rejected");
    await expectStillUnpaid(booking.id);
    expect((await onlyTransaction()).status).toBe("pending");
  });

  it("paymentId مختلف داخل الرسالة", async () => {
    const { booking } = await awaitingResult();
    const result = await processGatewayCallback(db, redirect({ ...captured(), paymentId: "600200000000000000" }), KEY);

    expect(result.kind).toBe("rejected");
    await expectStillUnpaid(booking.id);
  });

  it("trackId مختلف", async () => {
    const { booking } = await awaitingResult();
    const result = await processGatewayCallback(db, redirect({ ...captured(), trackId: "999999999" }), KEY);

    expect(result.kind).toBe("rejected");
    await expectStillUnpaid(booking.id);
  });

  it("paymentId غير معروف", async () => {
    await awaitingResult();
    expect((await processGatewayCallback(db, { paymentid: "nope", trandata: "AA" }, KEY)).kind).toBe("unknown");
  });

  it("مبلغ مختلف لا يؤكد الحجز ويفشل المعاملة", async () => {
    const { booking } = await awaitingResult();
    const result = await processGatewayCallback(db, redirect({ ...captured(), amt: "1.00" }), KEY);

    expect(result.kind).toBe("failed");
    await expectStillUnpaid(booking.id);
    expect(await onlyTransaction()).toMatchObject({ status: "failed", errorMessage: "المبلغ المدفوع لا يطابق مبلغ الطلب" });
  });
});

describe("فشل الدفع", () => {
  it("NOT CAPTURED يفشل المعاملة", async () => {
    const { booking } = await awaitingResult();
    const result = await processGatewayCallback(db, redirect({ ...captured(), result: "NOT CAPTURED" }), KEY);

    expect(result.kind).toBe("failed");
    await expectStillUnpaid(booking.id);
    expect(await onlyTransaction()).toMatchObject({ status: "failed", errorMessage: "NOT CAPTURED" });
  });

  it("بلاغ خطأ بلا trandata", async () => {
    const { booking } = await awaitingResult();
    const result = await processGatewayCallback(db, { paymentid: PAYMENT_ID, Error: "IPAY0200025", ErrorText: "Transaction reversed" }, KEY);

    expect(result.kind).toBe("failed");
    await expectStillUnpaid(booking.id);
    const transaction = await onlyTransaction();
    expect(transaction).toMatchObject({ status: "failed", errorMessage: "Transaction reversed" });
    expect(transaction.gatewayResponse?.error).toEqual({ error: "IPAY0200025", errortext: "Transaction reversed" });
    expect(transaction.gatewayResponse?.track_id).toBe(TRACK_ID); // لم تُمسح بيانات الطلب
  });
});

describe("confirmBookingPayment", () => {
  it("لا يؤكد مرتين لو استُدعي مباشرة", async () => {
    const { transaction } = await awaitingResult();
    expect(await confirmBookingPayment(db, transaction)).toBe("confirmed");
    expect(await confirmBookingPayment(db, transaction)).toBe("already_paid");
    expect(await db.select().from(payments)).toHaveLength(1);
  });
});

describe("المطابقة (Inquiry)", () => {
  it("المعاملات المعلقة بين 15 دقيقة ويومين فقط", async () => {
    const { transaction } = await awaitingResult();
    const now = new Date("2026-10-01T12:00:00Z");
    const at = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60_000);

    await db.update(paymentTransactions).set({ createdAt: at(10) }).where(eq(paymentTransactions.id, transaction.id));
    expect(await findPendingForReconcile(db, now)).toHaveLength(0);

    await db.update(paymentTransactions).set({ createdAt: at(16) }).where(eq(paymentTransactions.id, transaction.id));
    expect(await findPendingForReconcile(db, now)).toHaveLength(1);

    await db.update(paymentTransactions).set({ createdAt: at(3 * 24 * 60) }).where(eq(paymentTransactions.id, transaction.id));
    expect(await findPendingForReconcile(db, now)).toHaveLength(0);
  });

  it("جواب CAPTURED من الاستعلام يؤكد الحجز", async () => {
    const { booking, transaction } = await awaitingResult();

    const result = await applyInquiryResult(db, transaction.id, { paymentid: PAYMENT_ID, result: "CAPTURED", amt: "115.00", transid: "T1", cardtype: "VISA", card: "4111111111111111" });

    expect(result.kind).toBe("success");
    expect((await reload(booking.id)).status).toBe("confirmed");
    expect((await onlyTransaction()).cardLastFour).toBe("1111");
  });

  it("جواب سلبي يفشل المعاملة بلا أثر على الحجز", async () => {
    const { booking, transaction } = await awaitingResult();
    const result = await applyInquiryResult(db, transaction.id, { paymentid: PAYMENT_ID, result: "DENIED BY RISK" });

    expect(result.kind).toBe("failed");
    await expectStillUnpaid(booking.id);
  });
});

describe("الاسترداد", () => {
  async function paidBooking() {
    const ctx = await awaitingResult();
    await processGatewayCallback(db, redirect(captured()), KEY);
    return ctx;
  }

  it("لا تُسترد إلا معاملة مدفوعة", async () => {
    const { booking } = await awaitingResult();
    expect(await findRefundableTransaction(db, booking.id)).toBeNull();

    await processGatewayCallback(db, redirect(captured()), KEY);
    expect((await findRefundableTransaction(db, booking.id))?.status).toBe("success");
  });

  it("المطالبة بالاسترداد تُحجز مرة واحدة فقط", async () => {
    const { booking } = await paidBooking();
    const transaction = (await findRefundableTransaction(db, booking.id))!;

    expect(await claimRefund(db, transaction.id)).toBeNull(); // الأول يمضي
    expect(await claimRefund(db, transaction.id)).toBe("requested"); // الثاني يُمنع
  });

  it("استرداد ناجح يحدّث المعاملة والحجز والدفعة", async () => {
    const { booking } = await paidBooking();
    const transaction = (await findRefundableTransaction(db, booking.id))!;
    await claimRefund(db, transaction.id);

    await recordRefundOutcome(db, transaction, "refunded", { reason: "العميل طلب الإلغاء", result: "CAPTURED", refundTransId: "R1" });

    expect((await onlyTransaction())).toMatchObject({ status: "refunded" });
    expect((await onlyTransaction()).gatewayResponse).toMatchObject({ refund_status: "refunded", refund_trans_id: "R1", track_id: TRACK_ID });
    expect((await reload(booking.id)).paymentStatus).toBe("refunded");
    const [payment] = await db.select().from(payments);
    expect(payment).toMatchObject({ status: "refunded", refundAmount: "115.00", refundReason: "العميل طلب الإلغاء" });
  });

  it("استرداد قيد المعالجة (مدى) لا يغيّر الحالة", async () => {
    const { booking } = await paidBooking();
    const transaction = (await findRefundableTransaction(db, booking.id))!;

    await recordRefundOutcome(db, transaction, "processing", { reason: "طلب", result: "PROCESSING", refundTransId: null });

    expect((await onlyTransaction()).status).toBe("success");
    expect((await reload(booking.id)).paymentStatus).toBe("paid");
  });
});
