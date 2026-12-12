import { beforeAll, describe, expect, it } from "vitest";
import { renderEmail, type BookingView, type RenderContext } from "@/lib/email/render";
import { dateText, hm12, longArabicDate, money, timeRange } from "@/lib/email/format";
import { esc } from "@/lib/email/html";
import { routeManifest } from "@/lib/route-manifest";
import type { Notification } from "@/lib/notify";

beforeAll(() => {
  process.env.APP_URL = "https://app.test";
  process.env.ADMIN_PATH = "control-panel";
});

const booking: BookingView = {
  id: 42,
  number: "BK-ABC123",
  bookingDate: "2026-10-10",
  startTime: "10:00:00",
  endTime: "10:30:00",
  duration: 30,
  price: 1234.5,
  clientNotes: "ملاحظة",
  cancellationReason: "مشغول",
  startsAt: new Date("2026-10-10T07:00:00Z"),
  endsAt: new Date("2026-10-10T07:30:00Z"),
  clientName: "سارة",
  clientEmail: "sara@example.test",
  consultantName: "أحمد",
  consultantSpecialization: "التوجيه المهني",
  commissionRate: null,
  consultantEarnings: 987.6,
};
const ctx: RenderContext = { booking, invoice: { id: 7, amount: 100, paymentMethod: "card", createdAt: new Date("2026-10-09T10:00:00Z") }, paymentsRequired: true, now: new Date("2026-10-09T10:00:00Z") };

const ALL: Notification[] = [
  { type: "booking_approval_request", bookingId: 42, to: "a@x.test" },
  { type: "admin_booking_request", bookingId: 42, to: "a@x.test" },
  { type: "booking_pending", bookingId: 42, to: "a@x.test" },
  { type: "booking_approval_response", bookingId: 42, to: "a@x.test", approved: true },
  { type: "booking_approval_response", bookingId: 42, to: "a@x.test", approved: false },
  { type: "booking_confirmation", bookingId: 42, to: "a@x.test", audience: "client", withPayment: true },
  { type: "booking_confirmation", bookingId: 42, to: "a@x.test", audience: "consultant", withPayment: false },
  { type: "invoice", bookingId: 42, to: "a@x.test" },
  { type: "consultant_earnings", bookingId: 42, to: "a@x.test" },
  { type: "booking_status_notice", bookingId: 42, to: "a@x.test", audience: "client", event: "cancelled_by_client" },
  { type: "booking_status_notice", bookingId: 42, to: "a@x.test", audience: "consultant", event: "cancelled_by_admin" },
  { type: "booking_status_notice", bookingId: 42, to: "a@x.test", audience: "client", event: "no_show" },
  { type: "participant_joined", bookingId: 42, to: "a@x.test", audience: "consultant" },
  { type: "session_reminder", bookingId: 42, to: "a@x.test", audience: "client", kind: "open" },
  { type: "session_reminder", bookingId: 42, to: "a@x.test", audience: "consultant", kind: "1h" },
  { type: "session_reminder", bookingId: 42, to: "a@x.test", audience: "client", kind: "24h" },
  { type: "welcome", to: "a@x.test", name: "سارة", email: "sara@example.test", verificationUrl: "https://app.test/verify-email/tok" },
  { type: "password_reset", to: "a@x.test", name: "سارة", email: "sara@example.test", resetUrl: "https://app.test/reset-password/tok?email=sara%40example.test" },
  { type: "login_code", to: "a@x.test", code: "123456", minutes: 10 },
];

const label = (n: Notification) => n.type + ("audience" in n ? `/${n.audience}` : "") + ("kind" in n ? `/${n.kind}` : "") + ("event" in n ? `/${n.event}` : "") + ("approved" in n ? `/${n.approved}` : "");

const patterns = routeManifest.filter((r) => (r.methods as readonly string[]).includes("GET")).map((r) => new RegExp("^" + r.uri.replace("{ADMIN_PATH}", "control-panel").replace(/\{[^}]+\}/g, "[^/]+") + "$"));

describe("القوالب", () => {
  it.each(ALL.map((n) => [label(n), n] as const))("%s: صالح وكل روابطه صفحات موجودة", (_name, n) => {
    const email = renderEmail(n, ctx);
    expect(email.subject.length).toBeGreaterThan(5);
    expect(email.html).toContain('dir="rtl"');
    expect(email.html).not.toMatch(/\bundefined\b|\bnull\b|NaN|\[object/);

    const hrefs = [...email.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]!).filter((h) => !h.startsWith("mailto:") && !h.startsWith("https://wa.me"));
    for (const href of hrefs) {
      const url = new URL(href.replace(/&amp;/g, "&"));
      expect(url.origin, href).toBe("https://app.test");
      expect(patterns.some((re) => re.test(url.pathname)), href).toBe(true);
    }
  });

  it("الموضوعات كما في Laravel", () => {
    const subject = (n: Notification) => renderEmail(n, ctx).subject;
    expect(subject(ALL[0]!)).toBe("🔔 طلب حجز جديد يحتاج موافقتك - الطريق المشرق");
    expect(subject(ALL[1]!)).toBe("طلب حجز جديد: سارة مع أحمد");
    expect(subject(ALL[2]!)).toBe("طلب حجز جلسة قيد المراجعة - الطريق المشرق");
    expect(subject(ALL[3]!)).toBe("✅ تمت الموافقة على حجزك - الطريق المشرق");
    expect(subject(ALL[4]!)).toBe("❌ تم رفض طلب الحجز - الطريق المشرق");
    expect(subject(ALL[5]!)).toBe("تأكيد حجز جلستك الاستشارية");
    expect(subject(ALL[6]!)).toBe("لديك حجز جلسة استشارية جديدة");
    expect(subject(ALL[7]!)).toBe("فاتورة الدفع - الطريق المشرق #7");
    expect(subject(ALL[8]!)).toBe("تم إضافة أرباح جديدة لحسابك");
    expect(subject(ALL[9]!)).toBe("ألغى العميل الجلسة الاستشارية");
    expect(subject(ALL[10]!)).toBe("إلغاء الجلسة الاستشارية");
    expect(subject(ALL[11]!)).toBe("تسجيل عدم حضور للجلسة الاستشارية");
    expect(subject(ALL[12]!)).toBe("سارة دخل الجلسة وينتظرك الآن");
    expect(subject(ALL[13]!)).toBe("غرفة جلستك الاستشارية مفتوحة الآن");
    expect(subject(ALL[14]!)).toBe("جلستك الاستشارية تبدأ بعد ساعة");
    expect(subject(ALL[15]!)).toBe("تذكير: جلستك الاستشارية غدًا");
    expect(subject(ALL[16]!)).toBe("مرحباً بك في الطريق المشرق - تفعيل حسابك");
    expect(subject(ALL[17]!)).toBe("استعادة كلمة المرور - الطريق المشرق");
    expect(subject(ALL[18]!)).toBe("رمز الدخول إلى الطريق المشرق: 123456");
  });

  it("أي نص قادم من المستخدم يُهرَّب (لا HTML مُحقن)", () => {
    const evil: BookingView = { ...booking, clientName: '<script>alert(1)</script>', clientNotes: '"><img src=x onerror=1>', consultantName: "A&B" };
    for (const n of ALL) {
      const html = renderEmail(n, { ...ctx, booking: evil }).html;
      expect(html, label(n)).not.toContain("<script>alert");
      expect(html, label(n)).not.toContain("<img src=x");
    }
    const welcome = renderEmail({ type: "welcome", to: "a@x.test", name: "<b>x</b>", email: "e@x.test", verificationUrl: "https://app.test/v?a=1&b=2" }, ctx);
    expect(welcome.html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(welcome.html).toContain("v?a=1&amp;b=2");
  });

  it("ملف التقويم مرفق للتأكيد ولتذكير 24 ساعة فقط", () => {
    const withIcs = ALL.filter((n) => renderEmail(n, ctx).attachments.length > 0).map(label);
    expect(withIcs).toEqual(["booking_confirmation/client", "booking_confirmation/consultant", "session_reminder/client/24h"]);

    const [ics] = renderEmail(ALL[5]!, ctx).attachments;
    expect(ics).toMatchObject({ filename: "session.ics", contentType: "text/calendar" });
    const text = Buffer.from(ics!.content, "base64").toString("utf8");
    expect(text).toContain("BEGIN:VCALENDAR");
    expect(text).toContain("DTSTART:20261010T070000Z");
    expect(text).toContain("UID:booking-42@app.test");
    expect(text).toContain("https://app.test/video-call/42/join");
  });

  it("إيقاف الدفع يغيّر نص طلب الموافقة والمراجعة", () => {
    const off = { ...ctx, paymentsRequired: false };
    expect(renderEmail(ALL[0]!, off).html).toContain("بعد موافقتك يتأكد الحجز مباشرة");
    expect(renderEmail(ALL[0]!, ctx).html).toContain("قبل إتمام عملية الدفع");
    expect(renderEmail(ALL[2]!, off).html).toContain("يتأكد حجزك مباشرة");
  });

  it("الرفض يعرض السبب إن وُجد، والأرباح تعرض العمولة الافتراضية", () => {
    expect(renderEmail(ALL[4]!, ctx).html).toContain("مشغول");
    expect(renderEmail(ALL[4]!, { ...ctx, booking: { ...booking, cancellationReason: null } }).html).not.toContain("السبب");
    expect(renderEmail(ALL[8]!, ctx).html).toContain("20%");
    expect(renderEmail(ALL[8]!, { ...ctx, booking: { ...booking, commissionRate: 15 } }).html).toContain("15%");
  });

  it("الفاتورة: ضريبة 15% والإجمالي ورقم بستة خانات", () => {
    const html = renderEmail(ALL[7]!, ctx).html;
    expect(html).toContain("#000007");
    expect(html).toContain("15.00 ر.س");
    expect(html).toContain("115.00 ر.س");
    expect(html).toContain("بطاقة ائتمانية");
    expect(renderEmail(ALL[7]!, { ...ctx, invoice: { ...ctx.invoice!, paymentMethod: "bank" } }).html).toContain("تحويل بنكي");
  });
});

describe("التنسيق", () => {
  it("المبلغ كـ number_format", () => {
    expect(money(1234.5)).toBe("1,234.50");
    expect(money(0.005)).toBe("0.01");
    expect(money(115)).toBe("115.00");
  });

  it("الأوقات والتواريخ", () => {
    expect(hm12("00:30:00")).toBe("12:30 AM");
    expect(hm12("14:05:00")).toBe("02:05 PM");
    expect(timeRange("10:00:00", "10:30:00")).toBe("10:00 AM - 10:30 AM");
    expect(dateText("2026-10-09", "d/m/Y")).toBe("09/10/2026");
    expect(longArabicDate(new Date("2026-10-10T07:00:00Z"))).toBe("السبت 10 أكتوبر 2026");
  });

  it("esc يهرب الخمسة", () => {
    expect(esc(`<a href="x" b='y'>&`)).toBe("&lt;a href=&quot;x&quot; b=&#39;y&#39;&gt;&amp;");
    expect(esc(null)).toBe("");
  });
});

describe("تغطية كل Mailable في Laravel", () => {
  it("لكل Mailable نوع إشعار مقابل بقالب", async () => {
    const { readdirSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const dir = fileURLToPath(new URL("../../app/Mail", import.meta.url));
    const snake = (name: string) => name.replace(/Email$|Mail$|Notification$/, "").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();

    const laravel = readdirSync(dir).map((f) => snake(f.replace(".php", "")));
    const covered = new Set(ALL.map((n) => n.type));
    // BookingPendingNotification → booking_pending, LoginCodeMail → login_code, InvoiceEmail → invoice, ...
    for (const name of laravel) expect(covered, name).toContain(name);
  });
});
