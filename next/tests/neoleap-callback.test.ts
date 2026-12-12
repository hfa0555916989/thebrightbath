import { describe, expect, it } from "vitest";
import { evaluateCallback, evaluateResult, inquiryAction, refundClaim, refundStatus, type TransactionState } from "@/lib/neoleap/callback";
import { encrypt } from "@/lib/neoleap/crypto";

// نفس القيم في NeoleapPaymentTest.php
const KEY = "0123456789abcdef0123456789abcdef";
const PAYMENT_ID = "600200000000000001";
const TRACK_ID = "1260101120000";

const tx = (over: Partial<TransactionState> = {}): TransactionState => ({
  paymentId: PAYMENT_ID,
  status: "pending",
  trackId: TRACK_ID,
  amount: 115,
  ...over,
});

const captured = () => ({
  paymentId: PAYMENT_ID,
  trackId: TRACK_ID,
  result: "CAPTURED",
  amt: "115.00",
  transId: "201935166561122",
  card: "************1112",
  cardType: "MADA",
  authCode: "123456",
});

const redirect = (result: object, key = KEY) => ({
  paymentid: PAYMENT_ID,
  trandata: encrypt(JSON.stringify([result]), key),
});

describe("استقبال نتيجة البنك", () => {
  it("نتيجة CAPTURED سليمة تُقبل", () => {
    const decision = evaluateCallback(redirect(captured()), tx(), KEY);
    expect(decision.kind).toBe("result");
  });

  it("رسالة مشفرة بمفتاح آخر تُرفض", () => {
    const decision = evaluateCallback(redirect(captured(), "ATTACKERKEYATTACKERKEYATTACKER12"), tx(), KEY);
    expect(decision.kind).toBe("rejected");
  });

  it("paymentId مختلف داخل الرسالة المشفرة يُرفض", () => {
    const decision = evaluateCallback(redirect({ ...captured(), paymentId: "600200000000000000" }), tx(), KEY);
    expect(decision.kind).toBe("rejected");
  });

  it("trackId مختلف يُرفض", () => {
    const decision = evaluateCallback(redirect({ ...captured(), trackId: "999999999" }), tx(), KEY);
    expect(decision.kind).toBe("rejected");
  });

  it("paymentId غير معروف", () => {
    expect(evaluateCallback(redirect(captured()), null, KEY).kind).toBe("unknown");
    expect(evaluateCallback({ trandata: "AA" }, tx(), KEY).kind).toBe("unknown");
  });

  it("نتيجة مكررة بعد النجاح لا تُعالج مرة ثانية", () => {
    expect(evaluateCallback(redirect(captured()), tx({ status: "success" }), KEY).kind).toBe("already_success");
  });

  it("بلاغ خطأ بلا trandata يفشل الدفع برسالة البنك", () => {
    const decision = evaluateCallback({ paymentid: PAYMENT_ID, Error: "IPAY0200025", ErrorText: "Transaction reversed" }, tx(), KEY);
    expect(decision).toEqual({
      kind: "error_report",
      message: "Transaction reversed",
      error: { error: "IPAY0200025", errortext: "Transaction reversed" },
    });
  });

  it("بلاغ خطأ بلا نص يستخدم الرسالة العامة", () => {
    const decision = evaluateCallback({ paymentid: PAYMENT_ID }, tx(), KEY);
    expect(decision).toMatchObject({ kind: "error_report", message: "فشل في عملية الدفع" });
  });

  it("إشعار JSON مغلّف بقائمة يُقبل كما يُقبل التحويل من المتصفح", () => {
    const body = [{ paymentId: PAYMENT_ID, trandata: encrypt(JSON.stringify([captured()]), KEY) }];
    expect(evaluateCallback(body, tx(), KEY).kind).toBe("result");
  });
});

describe("قبول الدفع", () => {
  const data = (over: object = {}) => {
    const decision = evaluateCallback(redirect({ ...captured(), ...over }), tx(), KEY);
    if (decision.kind !== "result") throw new Error(decision.kind);
    return decision.data;
  };

  it("CAPTURED بنفس المبلغ ينجح ويسجل بيانات البطاقة", () => {
    expect(evaluateResult(tx(), data())).toMatchObject({
      outcome: "success",
      message: null,
      transactionId: "201935166561122",
      paymentMethod: "mada",
      cardType: "MADA",
      cardLastFour: "1112",
    });
  });

  it("مبلغ مختلف لا يؤكد الحجز", () => {
    expect(evaluateResult(tx(), data({ amt: "1.00" }))).toMatchObject({
      outcome: "amount_mismatch",
      message: "المبلغ المدفوع لا يطابق مبلغ الطلب",
      transactionId: null,
    });
  });

  it("فرق أقل من نصف هللة مقبول، وأكثر منه مرفوض", () => {
    expect(evaluateResult(tx(), data({ amt: "115.004" })).outcome).toBe("success");
    expect(evaluateResult(tx(), data({ amt: "115.01" })).outcome).toBe("amount_mismatch");
  });

  it("NOT CAPTURED يفشل برسالة النتيجة", () => {
    expect(evaluateResult(tx(), data({ result: "NOT CAPTURED" }))).toMatchObject({ outcome: "failed", message: "NOT CAPTURED" });
  });

  it("النتيجة تُقارن بدون حساسية للحالة والمسافات", () => {
    expect(evaluateResult(tx(), data({ result: " captured " })).outcome).toBe("success");
  });

  it("بدون cardType تكون الطريقة card", () => {
    const { cardtype: _ignored, ...rest } = data() as Record<string, unknown>;
    expect(evaluateResult(tx(), rest)).toMatchObject({ paymentMethod: "card", cardType: null });
  });
});

describe("المطابقة (Inquiry)", () => {
  it("CAPTURED مع مبلغ وسلبيات البنك المفهومة تُطبَّق", () => {
    expect(inquiryAction({ paymentid: PAYMENT_ID, result: "CAPTURED", amt: "115.00" }, PAYMENT_ID)).toBe("apply");
    for (const result of ["NOT CAPTURED", "DENIED BY RISK", "HOST TIMEOUT", "NOT APPROVED"]) {
      expect(inquiryAction({ paymentid: PAYMENT_ID, result }, PAYMENT_ID)).toBe("apply");
    }
  });

  it("أي جواب غير مفهوم يبقى معلقًا لمراجعة بشرية", () => {
    expect(inquiryAction({ paymentid: PAYMENT_ID, result: "CAPTURED" }, PAYMENT_ID)).toBe("skip");
    expect(inquiryAction({ paymentid: PAYMENT_ID, result: "PENDING" }, PAYMENT_ID)).toBe("skip");
    expect(inquiryAction({ paymentid: "other", result: "CAPTURED", amt: "1" }, PAYMENT_ID)).toBe("skip");
    expect(inquiryAction(null, PAYMENT_ID)).toBe("skip");
  });
});

describe("الاسترداد", () => {
  it("لا يُسترد مرتين", () => {
    expect(refundClaim(null)).toBe("proceed");
    expect(refundClaim("failed")).toBe("proceed");
    expect(refundClaim("requested")).toBe("processing");
    expect(refundClaim("processing")).toBe("processing");
    expect(refundClaim("refunded")).toBe("refunded");
  });

  it("نتيجة البنك إلى حالة", () => {
    expect(refundStatus("CAPTURED")).toBe("refunded");
    expect(refundStatus("processing")).toBe("processing");
    expect(refundStatus("DENIED")).toBe("failed");
    expect(refundStatus(undefined)).toBe("failed");
  });
});
