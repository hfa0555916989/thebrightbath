import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { effectiveCommissionRate, parseRate, platformCommissionRate } from "@/db/commission";
import { financeReport, paymentStats, transactionsPage } from "@/db/adminFinance";
import { getNeoleapSettings } from "@/db/paymentSettings";
import { createPendingTransaction, processGatewayCallback } from "@/db/payments";
import { bookings, consultants, payments, paymentTransactions } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { getSetting } from "@/db/siteSettings";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { encrypt } from "@/lib/neoleap/crypto";
import { bookingFlowHandler, refundHandler, testConnectionHandler } from "@/lib/admin-finance-http";
import { saveCommissionRate, saveGatewaySettings } from "@/services/adminFinance";
import { updateConsultant } from "@/services/adminConsultants";
import { decodeFlash } from "@/views/flash";
import { createBooking, createConsultant, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { configureGateway, fakeGateway, makeCtx, RESOURCE_KEY, supportAnswer } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  process.env.APP_URL = "https://app.test";
});

const NOW = new Date("2026-12-12T09:00:00Z"); // Saturday
const ctx = (extra = {}) => makeCtx(db, { now: () => NOW, ...extra });

describe("العمولة", () => {
  it("parseRate وrates الافتراضية والفعلية", async () => {
    expect(parseRate("25")).toBe(25);
    expect(parseRate("")).toBeNull();
    expect(parseRate("abc")).toBeNull();
    expect(parseRate("150")).toBeNull();
    expect(await platformCommissionRate(db)).toBe(20);
    expect(await effectiveCommissionRate(db, null)).toBe(20);
    await saveCommissionRate(ctx(), { commission_rate: "30" });
    expect(await platformCommissionRate(db)).toBe(30);
    expect(await effectiveCommissionRate(db, null)).toBe(30);
    expect(await effectiveCommissionRate(db, "10")).toBe(10);
    expect(await effectiveCommissionRate(db, "0")).toBe(0);
  });

  it("saveCommissionRate: يتحقق من النطاق ولا يحفظ الخطأ", async () => {
    for (const bad of ["", "abc", "-1", "101"]) {
      const flash = await saveCommissionRate(ctx(), { commission_rate: bad });
      expect(flash.errors?.commission_rate).toBeTruthy();
    }
    expect(await getSetting(db, "commission_rate", "none")).toBe("none");
    expect(await saveCommissionRate(ctx(), { commission_rate: "12.5" })).toEqual({ success: "تم تحديث إعدادات العمولة بنجاح" });
    expect(await platformCommissionRate(db)).toBe(12.5);
  });

  const TRACK = "1260101120000";
  const PID = "600200000000000001";
  async function pay(consultantRate: string | null) {
    const consultant = await createConsultant(db, { commissionRate: consultantRate });
    const { booking } = await createBooking(db, { consultantId: consultant.id, price: "100.00" });
    await createPendingTransaction(db, { bookingId: booking.id, trackId: TRACK, paymentId: PID, amount: 100, customerEmail: null, customerPhone: null, customerIp: "1.1.1.1" });
    const data = { paymentId: PID, trackId: TRACK, result: "CAPTURED", amt: "100.00", transId: "T1" };
    await processGatewayCallback(db, { paymentid: PID, trandata: encrypt(JSON.stringify([data]), RESOURCE_KEY) }, RESOURCE_KEY);
    return (await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!;
  }

  it("الدفع يستخدم نسبة المنصة عند غياب نسبة المستشار", async () => {
    await saveCommissionRate(ctx(), { commission_rate: "30" });
    expect(await pay(null)).toMatchObject({ adminEarnings: "30.00", consultantEarnings: "70.00" });
  });

  it("الدفع يستخدم نسبة المستشار إن وُجدت (حتى الصفر)", async () => {
    await saveCommissionRate(ctx(), { commission_rate: "30" });
    expect(await pay("10")).toMatchObject({ adminEarnings: "10.00", consultantEarnings: "90.00" });
  });

  it("تعديل المستشار يحفظ النسبة ويمسحها ويرفض خارج 0–100", async () => {
    const c = await createConsultant(db, { isActive: true });
    const base = { name: "د. سارة", email: "s@example.com", phone: "0555555555", specialization: "Career", specialization_ar: "الإرشاد", bio: "b", bio_ar: "ن", price_per_30_min: "120", price_per_60_min: "220", experience_years: "5", is_active: "1" };
    const rate = async () => (await db.select().from(consultants).where(eq(consultants.id, c.id)))[0]!.commissionRate;

    await updateConsultant(ctx(), c.id, { ...base, commission_rate: "15" }, null);
    expect(Number(await rate())).toBe(15);
    const bad = await updateConsultant(ctx(), c.id, { ...base, commission_rate: "101" }, null);
    expect(bad.errors?.commission_rate).toBe("نسبة العمولة يجب أن تكون بين 0 و100");
    expect(Number(await rate())).toBe(15);
    await updateConsultant(ctx(), c.id, { ...base, commission_rate: "" }, null);
    expect(await rate()).toBeNull();
  });
});

describe("التقرير المالي", () => {
  async function addPayment(userId: number, bookingId: number, amount: string, createdAt: Date, status: "completed" | "pending" = "completed") {
    await db.insert(payments).values({ paymentId: `P${Math.random()}`, bookingId, userId, amount, status, createdAt });
  }

  it("اليوم والشهر والإجمالي وأرباح المنصة وصافي المستشار", async () => {
    await saveCommissionRate(ctx(), { commission_rate: "25" });
    const a = await createConsultant(db, { commissionRate: null });
    const b = await createConsultant(db, { commissionRate: "10" });
    const ba = await createBooking(db, { consultantId: a.id, status: "completed", paymentStatus: "paid", price: "200.00" });
    const bb = await createBooking(db, { consultantId: b.id, status: "completed", paymentStatus: "paid", price: "100.00" });
    await createBooking(db, { consultantId: b.id, status: "confirmed", paymentStatus: "paid", price: "999.00" }); // غير مكتملة: لا تُحسب

    const u = ba.user!;
    await addPayment(u.id, ba.booking.id, "100.00", new Date("2026-12-12T07:00:00Z")); // اليوم
    await addPayment(u.id, ba.booking.id, "50.00", new Date("2026-12-02T07:00:00Z")); // هذا الشهر
    await addPayment(u.id, bb.booking.id, "300.00", new Date("2026-10-01T07:00:00Z")); // قديم
    await addPayment(u.id, bb.booking.id, "700.00", new Date("2026-12-12T08:00:00Z"), "pending"); // غير مكتملة

    const r = await financeReport(db, NOW);
    expect(r.todayRevenue).toBe(100);
    expect(r.monthRevenue).toBe(150);
    expect(r.totalRevenue).toBe(450);
    expect(r.commissionRate).toBe(25);
    expect(r.platformEarnings).toBeCloseTo(112.5);
    expect(r.recentPayments).toHaveLength(4);
    const net = Object.fromEntries(r.consultantEarnings.map((e) => [e.name, e]));
    expect(net[a.user.name]).toMatchObject({ sessions_count: 1, net_earnings: 150 });
    expect(net[b.user.name]).toMatchObject({ sessions_count: 1, net_earnings: 90 });
    expect(r.consultantEarnings).toHaveLength(2);
  });

  it("قاعدة فارغة: أصفار", async () => {
    expect(await financeReport(db, NOW)).toMatchObject({ todayRevenue: 0, monthRevenue: 0, totalRevenue: 0, platformEarnings: 0, consultantEarnings: [] });
  });
});

describe("المعاملات", () => {
  async function tx(n: number, over: Partial<typeof paymentTransactions.$inferInsert> = {}) {
    const { booking } = await createBooking(db);
    await db.insert(paymentTransactions).values({ transactionId: `TX${n}`, orderId: `ORD${n}`, bookingId: booking.id, amount: "10.00", amountCents: 1000, status: "success", customerEmail: `c${n}@mail.test`, ...over });
  }

  it("الفلترة بالحالة والبحث والترقيم", async () => {
    for (let i = 1; i <= 25; i++) await tx(i, { status: i % 5 === 0 ? "failed" : "success" });
    await tx(99, { status: "pending", customerEmail: "special@mail.test" });

    const p1 = await transactionsPage(db, {});
    expect(p1).toMatchObject({ page: 1, lastPage: 2, total: 26 });
    expect(p1.items).toHaveLength(20);
    expect((await transactionsPage(db, { page: 2 })).items).toHaveLength(6);
    expect((await transactionsPage(db, { status: "failed" })).total).toBe(5);
    expect((await transactionsPage(db, { search: "special" })).total).toBe(1);
    expect((await transactionsPage(db, { search: "ORD7" })).total).toBe(1);
    expect((await transactionsPage(db, { search: "%" })).total).toBe(0); // الرمز % حرفي
    const stats = await paymentStats(db);
    expect(stats).toMatchObject({ total: 26, failed: 5, pending: 1, successful: 20, total_amount: "200.00" });
  });
});

describe("إعدادات البوابة", () => {
  const full = { tranportal_id: "TP1", tranportal_password: "pw", resource_key: RESOURCE_KEY, endpoint_url: "https://bank.test/t", support_endpoint_url: "https://bank.test/s", is_active: "1", is_sandbox: "1" };

  it("لا تفعيل قبل اكتمال البيانات، ثم يُحفظ ويبقى السر عند تركه فارغًا", async () => {
    const early = await saveGatewaySettings(ctx(), { tranportal_id: "TP1", is_active: "1" });
    expect(early.error).toContain("لا يمكن تفعيل البوابة");
    expect(await getNeoleapSettings(db, ctx().key)).toBeNull();

    expect(await saveGatewaySettings(ctx(), full)).toEqual({ success: "تم حفظ إعدادات الدفع بنجاح" });
    const saved = await getNeoleapSettings(db, ctx().key);
    expect(saved).toMatchObject({ tranportalId: "TP1", tranportalPassword: "pw", resourceKey: RESOURCE_KEY, isActive: true });

    await saveGatewaySettings(ctx(), { ...full, tranportal_password: "", resource_key: "", tranportal_id: "TP2" });
    expect(await getNeoleapSettings(db, ctx().key)).toMatchObject({ tranportalId: "TP2", tranportalPassword: "pw", resourceKey: RESOURCE_KEY });

    await saveGatewaySettings(ctx(), { ...full, tranportal_password: "new" , is_active: undefined });
    expect(await getNeoleapSettings(db, ctx().key)).toMatchObject({ tranportalPassword: "new", isActive: false });
  });

  it("التحقق: resource_key بطول 32 وروابط https", async () => {
    const r = await saveGatewaySettings(ctx(), { ...full, resource_key: "short", endpoint_url: "http://x.test", support_endpoint_url: "nope" });
    expect(Object.keys(r.errors ?? {}).sort()).toEqual(["endpoint_url", "resource_key", "support_endpoint_url"]);
    expect(await getNeoleapSettings(db, ctx().key)).toBeNull();
  });
});

describe("معالجات HTTP", () => {
  async function req(userId: number | null, fields: Record<string, string>, headers: Record<string, string> = {}) {
    const cookie = userId ? `${SESSION_COOKIE}=${(await createSession(db, { userId, remember: false } as never)).token}` : "";
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, v);
    return new Request("https://app.test/control-panel/payment-settings/x", { method: "POST", headers: { cookie, ...headers }, body });
  }
  const flashOf = (res: Response) => {
    const raw = res.headers.getSetCookie().find((c) => c.startsWith("bp_flash="));
    return raw ? decodeFlash(decodeURIComponent(raw.split(";")[0]!.slice("bp_flash=".length))) : {};
  };
  const loc = (res: Response) => new URL(res.headers.get("location")!).pathname;

  it("غير الأدمن لا يصل: زائر للدخول، مستشار للرئيسية، واختبار الاتصال يرجع 403 JSON", async () => {
    const counselor = await createUser(db, { role: "counselor" });
    expect(loc(await bookingFlowHandler(ctx(), await req(null, {})))).toBe("/auth/access");
    const res = await bookingFlowHandler(ctx(), await req(counselor.id, { payments_required: "1" }));
    expect(loc(res)).toBe("/");
    expect(await getSetting(db, "payments_required", "unset")).toBe("unset");
    const json = await testConnectionHandler(ctx(), await req(counselor.id, {}, { accept: "application/json" }));
    expect(json.status).toBe(403);
    expect((await bookingFlowHandler(ctx(), await req(counselor.id, {}, { origin: "https://evil.test" }))).status).toBe(403);
  });

  it("إعدادات مسار الحجز: تحفظ، وبريد خاطئ يعيد خطأ", async () => {
    const admin = await createUser(db, { role: "admin" });
    const ok = await bookingFlowHandler(ctx(), await req(admin.id, { payments_required: "1", admin_notification_email: "ops@example.com" }));
    expect(flashOf(ok).success).toBeTruthy();
    const bad = await bookingFlowHandler(ctx(), await req(admin.id, { payments_required: "1", admin_notification_email: "not-an-email" }));
    expect(flashOf(bad).errors?.admin_notification_email).toBeTruthy();
  });

  it("اختبار الاتصال للأدمن JSON", async () => {
    const admin = await createUser(db, { role: "admin" });
    const res = await testConnectionHandler(ctx({ fetch: fakeGateway(() => ({})).fetch }), await req(admin.id, {}));
    expect(res.status).toBe(200);
    expect(typeof (await res.json())).toBe("object");
  });

  it("الاسترداد: 404 لمعاملة مفقودة، ونجاح يلغي الحجز، وغير الأدمن لا ينفذ", async () => {
    const admin = await createUser(db, { role: "admin" });
    expect((await refundHandler(ctx(), await req(admin.id, {}), "9999")).status).toBe(404);

    await configureGateway(db);
    const { booking } = await createBooking(db, { status: "approved" });
    await createPendingTransaction(db, { bookingId: booking.id, trackId: "TRK1", paymentId: "PID1", amount: 115, customerEmail: null, customerPhone: null, customerIp: "1.1.1.1" });
    const data = { paymentId: "PID1", trackId: "TRK1", amt: "115.00", result: "CAPTURED", transId: "T1" };
    await processGatewayCallback(db, { paymentid: "PID1", trandata: encrypt(JSON.stringify([data]), RESOURCE_KEY) }, RESOURCE_KEY);
    const [t] = await db.select().from(paymentTransactions);

    const counselor = await createUser(db, { role: "counselor" });
    await refundHandler(ctx(), await req(counselor.id, {}), String(t!.id));
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.status).toBe("confirmed");

    const failing = fakeGateway(() => ({ status: "0" }));
    const failed = await refundHandler(ctx({ fetch: failing.fetch }), await req(admin.id, {}), String(t!.id));
    expect(flashOf(failed).error).toContain("فشل الاسترداد");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.status).toBe("confirmed");

    const gw = fakeGateway(() => supportAnswer({ result: "CAPTURED" }));
    const done = await refundHandler(ctx({ fetch: gw.fetch }), await req(admin.id, {}), String(t!.id));
    expect(flashOf(done).success).toBeTruthy();
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.status).toBe("cancelled");
  });
});
