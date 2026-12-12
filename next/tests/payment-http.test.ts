import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { createPendingTransaction } from "@/db/payments";
import { createSession } from "@/db/sessions";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { cronAuthorized } from "@/lib/cron";
import { encrypt } from "@/lib/neoleap/crypto";
import { clientIps } from "@/lib/client-ip";
import { neoleapCallback, paymentStatus } from "@/lib/payment-http";
import { createBooking, createUser } from "./helpers/factories";
import { createTestDb, resetDb } from "./helpers/db";
import { configureGateway, makeCtx, RESOURCE_KEY } from "./helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  await configureGateway(db);
  process.env.APP_URL = "https://app.test";
});

const trandata = (over = {}) => encrypt(JSON.stringify([{ paymentId: "PID1", trackId: "TRK1", amt: "115.00", result: "CAPTURED", transId: "T9", ...over }]), RESOURCE_KEY);

async function pending() {
  const made = await createBooking(db);
  await createPendingTransaction(db, { bookingId: made.booking.id, trackId: "TRK1", paymentId: "PID1", amount: 115, customerEmail: null, customerPhone: null, customerIp: null });
  return made;
}
const json = (body: unknown) => new Request("https://app.test/payment/neoleap/response", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const form = (fields: Record<string, string>) => new Request("https://app.test/payment/neoleap/response", { method: "POST", body: new URLSearchParams(fields) });

describe("إشعار البنك (JSON)", () => {
  it("يؤكَّد للبنك فقط بعد قبول الدفع", async () => {
    await pending();
    const res = await neoleapCallback(makeCtx(db), json([{ paymentId: "PID1", trandata: trandata() }]));
    expect(await res.json()).toEqual([{ status: "1", result: "https://app.test/payment/neoleap/response" }]);
  });

  it("مبلغ خاطئ أو معاملة مجهولة → status 2 (البنك يلغي العملية)", async () => {
    await pending();
    const wrong = await neoleapCallback(makeCtx(db), json([{ paymentId: "PID1", trandata: trandata({ amt: "5.00" }) }]));
    expect(await wrong.json()).toEqual([{ status: "2", result: null }]);
    const unknown = await neoleapCallback(makeCtx(db), json([{ paymentId: "NOPE", trandata: trandata() }]));
    expect(await unknown.json()).toEqual([{ status: "2", result: null }]);
  });

  it("تكرار الإشعار بعد النجاح يُؤكَّد أيضًا", async () => {
    await pending();
    const body = [{ paymentId: "PID1", trandata: trandata() }];
    await neoleapCallback(makeCtx(db), json(body));
    expect(await (await neoleapCallback(makeCtx(db), json(body))).json()).toEqual([{ status: "1", result: "https://app.test/payment/neoleap/response" }]);
  });
});

describe("عودة العميل من البنك (متصفح)", () => {
  it("نجاح → /payment/success?payment_id=", async () => {
    await pending();
    const res = await neoleapCallback(makeCtx(db), form({ paymentId: "PID1", trandata: trandata() }));
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://app.test/payment/success?payment_id=PID1");
  });

  it("فشل → /payment/failed مع رسالة الخطأ، وبدون معاملة بلا رسالة", async () => {
    await pending();
    const failed = await neoleapCallback(makeCtx(db), form({ paymentId: "PID1", error: "E1", errorText: "بطاقة مرفوضة" }));
    const url = new URL(failed.headers.get("location")!);
    expect(url.pathname).toBe("/payment/failed");
    expect(url.searchParams.get("error")).toBeTruthy();

    const unknown = await neoleapCallback(makeCtx(db), new Request("https://app.test/payment/neoleap/error?paymentId=ZZZ"));
    expect(unknown.headers.get("location")).toBe("https://app.test/payment/failed");
  });
});

describe("GET /payment/status/{transactionId}", () => {
  const withCookie = async (userId: number) => {
    const { token } = await createSession(db, { userId, remember: false } as never);
    return new Request("https://app.test/payment/status/TRK1", { headers: { cookie: `${SESSION_COOKIE}=${token}` } });
  };

  it("صاحب الحجز يرى الحالة بالعربية", async () => {
    const { booking } = await pending();
    const res = await paymentStatus(makeCtx(db), await withCookie(booking.userId), "TRK1");
    expect(await res.json()).toEqual({ success: true, status: "pending", status_label: "قيد الانتظار" });
  });

  it("غير صاحب الحجز أو معاملة غير موجودة → 404، وبلا دخول → 401", async () => {
    const { booking } = await pending();
    const stranger = await createUser(db);
    const res = await paymentStatus(makeCtx(db), await withCookie(stranger.id), "TRK1");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ success: false, message: "المعاملة غير موجودة" });
    expect((await paymentStatus(makeCtx(db), await withCookie(booking.userId), "NOPE")).status).toBe(404);
    expect((await paymentStatus(makeCtx(db), new Request("https://app.test/x"), "TRK1")).status).toBe(401);
  });
});

describe("أدوات مساعدة", () => {
  it("cron لا يعمل بدون السر الصحيح", () => {
    const req = (h?: string) => new Request("https://x.test", { headers: h ? { authorization: h } : {} });
    expect(cronAuthorized(req("Bearer s3"), "s3")).toBe(true);
    expect(cronAuthorized(req("Bearer bad"), "s3")).toBe(false);
    expect(cronAuthorized(req(), "s3")).toBe(false);
    expect(cronAuthorized(req("Bearer "), "")).toBe(false);
    expect(cronAuthorized(req("Bearer undefined"), undefined)).toBe(false);
  });

  it("عنوان العميل أولًا ثم الوسطاء، بدون تكرار", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1", "x-real-ip": "203.0.113.9" });
    expect(clientIps(headers)).toEqual(["203.0.113.9", "10.0.0.1"]);
    expect(clientIps(new Headers())).toEqual([]);
  });
});

describe("إعداد البريد", () => {
  it("المرسل من البيئة مع افتراضي", async () => {
    const { mailConfigFromEnv } = await import("@/lib/email/resend");
    delete process.env.MAIL_FROM_ADDRESS;
    expect(mailConfigFromEnv().fromAddress).toBe("noreply@thebrightbath.com");
    process.env.MAIL_FROM_ADDRESS = "x@y.test";
    expect(mailConfigFromEnv().fromAddress).toBe("x@y.test");
    delete process.env.MAIL_FROM_ADDRESS;
  });
});
