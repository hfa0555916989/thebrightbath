import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { AttemptView } from "@/db/client";
import type { ClientBooking, PanelConsultant, PanelDashboard } from "@/db/consultantPanel";
import { toBookingView, consultantView } from "@/db/consultations";
import { routeManifest } from "@/lib/route-manifest";
import { buildView } from "@/views/context";
import { PhpDate } from "@/views/helpers";
import { ConsultantClientDetails } from "@/views/consultant/ClientDetails";
import { ConsultantDashboard } from "@/views/consultant/Dashboard";
import { ConsultantEarnings } from "@/views/consultant/Earnings";
import { ConsultantFrame } from "@/views/consultant/Frame";
import { ConsultantPendingRequests } from "@/views/consultant/PendingRequests";
import { ConsultantProfile } from "@/views/consultant/Profile";
import { ConsultantSchedule } from "@/views/consultant/Schedule";
import { ConsultantSessions } from "@/views/consultant/Sessions";

const view = buildView({}, { id: 5, name: "سارة", email: "s@x.test", role: "counselor" }, {}, "/");
const consultant: PanelConsultant = {
  id: 3, user_id: 5, specialization: "التوجيه", bio: "نبذة", phone: "05", rating: "4.5", reviews_count: 2, notification_email: null,
  bank_name: "الراجحي", bank_account_name: "سارة", bank_account_number: "123", bank_iban: "SA1", commission_rate: null, price_per_60_min: "200.00",
  user: { id: 5, name: "سارة", email: "s@x.test" },
};
const row = { id: 9, bookingNumber: "BK-1", bookingDate: "2026-10-10", startTime: "10:00:00", endTime: "10:30:00", durationMinutes: 30, price: "100.00", status: "confirmed", paymentStatus: "paid", clientNotes: "ملاحظة <b>", userId: 1, consultantId: 3 };
const now = new Date("2026-10-10T07:00:00Z");
const booking = (over: Partial<ClientBooking> = {}, status = "confirmed"): ClientBooking => ({
  ...toBookingView({ ...row, status, consultantJoinedAt: null, clientJoinedAt: new Date("2026-10-10T06:55:00Z") } as never, consultantView({ id: 3, specializationAr: "x", pricePer30Min: "1", pricePer60Min: "1", rating: "5", isFeatured: false } as never, ""), now),
  user: { name: "عميل <i>", email: "c@x.test", phone: null },
  created_at: new PhpDate(now),
  created_ago: "منذ ساعتين",
  consultant_earnings: "80.00",
  ...over,
});
const page = <T,>(items: T[]) => ({ items, page: 1, lastPage: 2, total: items.length + 15 });

const known = (path: string) => routeManifest.some((r) => new RegExp("^" + r.uri.replace("{ADMIN_PATH}", "control-panel").replace(/\{[^}]+\}/g, "[^/]+") + "$").test(path)) || path.startsWith("/images/");
const links = (m: string) => [...m.matchAll(/(?:href|action)="(\/[^"#?]*)/g)].map((x) => x[1]!);

const dashboard: PanelDashboard = { todayBookings: [booking()], upcomingBookings: [booking()], monthlyEarnings: 1234.5, totalSessions: 7, pendingRequestsCount: 2 };
const attempt = (over: Partial<AttemptView> = {}): AttemptView => ({ id: 1, user_id: 1, assessment_name: "x", assessment_slug: "holland", type_code: "RIA", summary: null, scores_json: { R: 5, I: 4, A: 3 }, answers_json: null, created_at: new PhpDate(now), ...over });

const pages: [string, React.ReactElement][] = [
  ["dashboard", <ConsultantDashboard view={view} consultant={consultant} data={dashboard} />],
  ["pending", <ConsultantPendingRequests view={view} pendingBookings={[booking({}, "pending_approval")]} paymentsRequired />],
  ["pending-empty", <ConsultantPendingRequests view={view} pendingBookings={[]} paymentsRequired={false} />],
  ["sessions", <ConsultantSessions view={view} sessions={page([booking(), booking({}, "rejected")])} />],
  ["schedule", <ConsultantSchedule view={view} schedules={[{ day_of_week: 6, is_available: true, start_time: "09:00:00", end_time: "12:00:00" }]} />],
  ["earnings", <ConsultantEarnings view={view} consultant={consultant} totalEarnings={500} recentPayments={[booking({}, "completed")]} />],
  ["profile", <ConsultantProfile view={view} consultant={consultant} />],
  ["client-holland", <ConsultantClientDetails view={view} booking={booking()} assessmentResults={[attempt()]} />],
  ["client-mbti", <ConsultantClientDetails view={view} booking={booking()} assessmentResults={[attempt({ assessment_slug: "mbti", type_code: "INTJ" }), attempt({ assessment_slug: "mi", type_code: "linguistic", scores_json: { linguistic: 4, logical: 3, spatial: 2, musical: 1 } }), attempt({ assessment_slug: "swot" })]} />],
  ["client-empty", <ConsultantClientDetails view={view} booking={booking({}, "completed")} assessmentResults={[]} />],
  ["frame", <ConsultantFrame view={view} title="عنوان" active="consultant.sessions" pendingCount={3}>محتوى</ConsultantFrame>],
];

describe("لوحة المستشار: العروض", () => {
  it.each(pages.map(([n, node]) => [n, node] as const))("%s: بلا بقايا PHP وروابطها حقيقية", (_n, node) => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const markup = renderToStaticMarkup(node).replace(/<script>[\s\S]*?<\/script>/g, "");
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
    expect(markup).not.toMatch(/@(if|foreach|section|csrf|switch|case|break)|\{\{|\}\}|undefined|NaN|\[object|Carbon|TODO\(blade\)/i);
    for (const l of links(markup)) expect(known(l), l).toBe(true);
  });

  it("الشريط الجانبي: الصفحة الحالية مميزة وعدّاد الطلبات ظاهر", () => {
    const m = renderToStaticMarkup(pages[10]![1]);
    expect(m).toMatch(/href="\/consultant\/sessions" class="[^"]*bg-brand-gold/);
    expect(m).not.toMatch(/href="\/consultant\/earnings" class="[^"]*bg-brand-gold/);
    expect(m).toContain(">3</span>");
    expect(m).toContain('action="/logout"');
    expect(renderToStaticMarkup(<ConsultantFrame view={view} title="t" active="consultant.dashboard" pendingCount={0}>x</ConsultantFrame>)).not.toContain("animate-pulse");
  });

  it("اللوحة: الإحصاءات ورابط الانضمام وأن العميل داخل الجلسة", () => {
    const m = renderToStaticMarkup(pages[0]![1]);
    expect(m).toContain("1,235");
    expect(m).toContain('href="/video-call/9/join"');
    expect(m).toContain("العميل في الجلسة الآن");
    expect(m).toContain('href="/consultant/client/9"');
  });

  it("الطلبات المعلقة: القبول والرفض وأسماء العملاء مهرّبة ونافذة الرفض بـ Alpine", () => {
    const m = renderToStaticMarkup(pages[1]![1]);
    expect(m).toContain('action="/consultant/booking/9/approve"');
    expect(m).toContain("عميل &lt;i&gt;");
    expect(m).toContain("ملاحظة &lt;b&gt;");
    expect(m).toContain("منذ ساعتين");
    expect(m).toContain("/consultant/booking/__ID__/reject");
    expect(m).toContain("x-on:click=\"rejectId = 9\"");
    expect(m).toContain("10:00 AM");
    expect(renderToStaticMarkup(pages[2]![1])).not.toContain('action="/consultant/booking/');
  });

  it("الجلسات: شارة لكل حالة (حتى غير المعروفة) وترقيم", () => {
    const m = renderToStaticMarkup(pages[3]![1]);
    expect(m).toContain("مؤكد");
    expect(m).toContain("مرفوض");
    expect(m).toContain('href="/consultant/sessions?page=2"');
  });

  it("الجدول: اليوم المفعّل مؤشَّر وغيره بلا علامة", () => {
    const m = renderToStaticMarkup(pages[4]![1]);
    expect(m).toContain('name="schedule[6][available]"');
    expect(m.match(/checked=""/g)).toHaveLength(1);
    expect(m).toContain('value="09:00:00"');
  });

  it("الأرباح والملف: النسبة الافتراضية 80% وسعر الساعة", () => {
    const m = renderToStaticMarkup(pages[5]![1]);
    expect(m).toContain("80%");
    expect(m).toContain("200 ر.س");
    const p = renderToStaticMarkup(pages[6]![1]);
    expect(p).toContain('action="/consultant/profile/notification-email"');
    expect(p).toContain('value="SA1"');
  });

  it("تفاصيل العميل: نتائج كل اختبار", () => {
    expect(renderToStaticMarkup(pages[7]![1])).toContain("RIA");
    const m = renderToStaticMarkup(pages[8]![1]);
    expect(m).toContain("INTJ");
    expect(m).toContain("اختبار الذكاءات المتعددة");
    expect(m).toContain("swot");
    expect(renderToStaticMarkup(pages[9]![1])).toContain("لم يُكمل العميل أي اختبارات بعد");
  });
});
