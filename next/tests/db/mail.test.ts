import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { emailOutbox } from "@/db/schema";
import { claimDue, enqueueEmail, MAX_ATTEMPTS } from "@/db/outbox";
import { createPendingTransaction } from "@/db/payments";
import { encrypt } from "@/lib/neoleap/crypto";
import { approveBooking, requestBooking, saveBookingFlowSettings } from "@/services/bookings";
import { deliverPending, OutboxNotifier } from "@/services/mail";
import { handleGatewayCallback } from "@/services/payments";
import { createBooking, createConsultant, createSchedule, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { configureGateway, makeCtx, RESOURCE_KEY } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  process.env.APP_URL = "https://app.test";
});

const NOW = new Date("2026-10-05T08:00:00Z");
const config = { apiKey: "re_test", fromAddress: "noreply@example.test", fromName: "الطريق المشرق" };
const rows = () => db.select().from(emailOutbox).orderBy(emailOutbox.id);

/** a context whose notifier really renders into the outbox */
function realCtx(extra: Record<string, unknown> = {}) {
  const ctx = makeCtx(db, { now: () => NOW, ...extra });
  ctx.notifier = new OutboxNotifier(ctx) as never;
  return ctx;
}

function resendFake(statuses: number[] = [200]) {
  const calls: { url: string; headers: Record<string, string>; body: any }[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), headers: init?.headers as Record<string, string>, body: JSON.parse(String(init?.body)) });
    const status = statuses[Math.min(calls.length, statuses.length) - 1]!;
    return status === 200 ? Response.json({ id: "email_1" }) : new Response('{"message":"boom"}', { status });
  });
  return { calls, fetch: fetchImpl as unknown as typeof fetch };
}

describe("الصندوق الصادر", () => {
  it("الإشعار يُرسَم ويُخزَّن بالمستلم والموضوع والمرفقات", async () => {
    const { booking } = await createBooking(db, { status: "confirmed", paymentStatus: "paid" });
    const ctx = realCtx();

    await ctx.notifier.send({ type: "booking_confirmation", bookingId: booking.id, to: "client@example.test", audience: "client", withPayment: true });

    const [row] = await rows();
    expect(row).toMatchObject({ type: "booking_confirmation", toEmail: "client@example.test", subject: "تأكيد حجز جلستك الاستشارية", status: "pending", attempts: 0 });
    expect(row!.html).toContain("https://app.test/my-sessions");
    expect(row!.attachments).toHaveLength(1);
    expect(row!.attachments[0]!.filename).toBe("session.ics");
  });

  it("لا حجز = خطأ واضح (والخدمات تلتقطه عبر notifySafely)", async () => {
    await expect(realCtx().notifier.send({ type: "booking_pending", bookingId: 999, to: "a@x.test" })).rejects.toThrow("Booking 999 not found");
  });

  it("إيميل الدفع الناجح كاملًا: التأكيدان والفاتورة والأرباح", async () => {
    const { booking } = await createBooking(db, { status: "approved" });
    await createPendingTransaction(db, { bookingId: booking.id, trackId: "TRK", paymentId: "PID", amount: 115, customerEmail: null, customerPhone: null, customerIp: null });
    await configureGateway(db);
    const ctx = realCtx();

    await handleGatewayCallback(ctx, { paymentId: "PID", trandata: encrypt(JSON.stringify([{ paymentId: "PID", trackId: "TRK", amt: "115.00", result: "CAPTURED", transId: "T1" }]), RESOURCE_KEY) });

    expect((await rows()).map((r) => r.type).sort()).toEqual(["booking_confirmation", "booking_confirmation", "consultant_earnings", "invoice"]);
    const invoice = (await rows()).find((r) => r.type === "invoice")!;
    expect(invoice.subject).toMatch(/^فاتورة الدفع - الطريق المشرق #\d+$/);
    expect(invoice.html).toContain("115.00 ر.س");
  });

  it("طلب حجز كامل يخزن إيميلات المستشار والإدارة والعميل بنص الدفع الحالي", async () => {
    const consultant = await createConsultant(db);
    await createSchedule(db, consultant.id);
    const user = await createUser(db);
    const ctx = realCtx();
    process.env.SUPERVISOR_EMAIL = "admin@example.test";

    await saveBookingFlowSettings(ctx, { paymentsRequired: false });
    const { id } = await requestBooking(ctx, { userId: user.id, consultantId: consultant.id, bookingDate: "2026-10-10", startTime: "10:00", duration: 30 });
    delete process.env.SUPERVISOR_EMAIL;

    expect((await rows()).map((r) => [r.type, r.toEmail])).toEqual([
      ["booking_approval_request", consultant.user.email],
      ["admin_booking_request", "admin@example.test"],
      ["booking_pending", user.email],
    ]);
    expect((await rows())[0]!.html).toContain("بعد موافقتك يتأكد الحجز مباشرة");
    expect((await rows())[1]!.html).toContain(`/control-panel/bookings/${id}`);

    await approveBooking(ctx, id, consultant.user.id);
    expect((await rows()).slice(3).map((r) => r.type)).toEqual(["booking_confirmation", "booking_confirmation"]);
  });
});

describe("التسليم عبر Resend", () => {
  const enqueue = (over = {}) => enqueueEmail(db, { type: "welcome", to: "a@x.test", subject: "موضوع", html: "<p>مرحبا</p>", attachments: [{ filename: "session.ics", contentType: "text/calendar", content: "QkVHSU4=" }], ...over }, NOW);

  it("يرسل بالترويسات والمرفقات ويعلّم المرسل", async () => {
    const id = await enqueue();
    const gw = resendFake();

    expect(await deliverPending(makeCtx(db, { now: () => NOW, fetch: gw.fetch }), config)).toEqual({ sent: 1, failed: 0 });

    const [call] = gw.calls;
    expect(call!.url).toBe("https://api.resend.com/emails");
    expect(call!.headers.Authorization).toBe("Bearer re_test");
    expect(call!.headers["Idempotency-Key"]).toBe(`outbox-${id}`);
    expect(call!.body).toEqual({ from: "الطريق المشرق <noreply@example.test>", to: ["a@x.test"], subject: "موضوع", html: "<p>مرحبا</p>", attachments: [{ filename: "session.ics", content: "QkVHSU4=", content_type: "text/calendar" }] });
    expect((await rows())[0]).toMatchObject({ status: "sent", attempts: 1, lastError: null });
    expect((await rows())[0]!.sentAt).not.toBeNull();
  });

  it("المرسل لا يُرسل مرتين", async () => {
    await enqueue();
    const gw = resendFake();
    const ctx = makeCtx(db, { now: () => NOW, fetch: gw.fetch });
    await deliverPending(ctx, config);
    await deliverPending(ctx, config);
    expect(gw.calls).toHaveLength(1);
  });

  it("فشل مؤقت: يبقى معلقًا بتأخير متزايد ثم ينجح لاحقًا", async () => {
    await enqueue();
    const gw = resendFake([500, 200]);

    expect(await deliverPending(makeCtx(db, { now: () => NOW, fetch: gw.fetch }), config)).toEqual({ sent: 0, failed: 1 });
    expect((await rows())[0]).toMatchObject({ status: "pending", attempts: 1 });
    expect((await rows())[0]!.lastError).toContain("Resend 500");
    expect((await rows())[0]!.nextAttemptAt.getTime()).toBe(NOW.getTime() + 60_000);

    // not due yet
    expect(await deliverPending(makeCtx(db, { now: () => new Date(NOW.getTime() + 30_000), fetch: gw.fetch }), config)).toEqual({ sent: 0, failed: 0 });
    expect(gw.calls).toHaveLength(1);

    expect(await deliverPending(makeCtx(db, { now: () => new Date(NOW.getTime() + 61_000), fetch: gw.fetch }), config)).toEqual({ sent: 1, failed: 0 });
    expect((await rows())[0]).toMatchObject({ status: "sent", attempts: 2 });
  });

  it(`يستسلم بعد ${MAX_ATTEMPTS} محاولات ويبقى السبب مسجلًا`, async () => {
    await enqueue();
    const gw = resendFake([500]);
    let at = NOW.getTime();
    for (let i = 0; i < MAX_ATTEMPTS + 2; i++) {
      await deliverPending(makeCtx(db, { now: () => new Date(at), fetch: gw.fetch }), config);
      at += 24 * 3600_000;
    }
    expect(gw.calls).toHaveLength(MAX_ATTEMPTS);
    expect((await rows())[0]).toMatchObject({ status: "failed", attempts: MAX_ATTEMPTS });
  });

  it("بلا RESEND_KEY لا يُفقد شيء: يبقى معلقًا", async () => {
    await enqueue();
    const gw = resendFake();
    expect(await deliverPending(makeCtx(db, { now: () => NOW, fetch: gw.fetch }), { ...config, apiKey: "" })).toEqual({ sent: 0, failed: 1 });
    expect(gw.calls).toHaveLength(0);
    expect((await rows())[0]!.status).toBe("pending");
  });

  it("عاملان متزامنان لا يأخذان الإيميل نفسه", async () => {
    for (let i = 0; i < 6; i++) await enqueue({ to: `u${i}@x.test` });
    const [a, b] = await Promise.all([claimDue(db, NOW), claimDue(db, NOW)]);
    const ids = [...a, ...b].map((r) => r.id);
    expect(ids).toHaveLength(6);
    expect(new Set(ids).size).toBe(6);
  });
});

