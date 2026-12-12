import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { AdminBooking, AdminDashboard as DashboardData, BookingTransaction, UsersPage } from "@/db/admin";
import type { ProfileUser } from "@/db/client";
import { consultantView, toBookingView } from "@/db/consultations";
import { routeManifest } from "@/lib/route-manifest";
import { buildView } from "@/views/context";
import { PhpDate } from "@/views/helpers";
import { AdminBookingShow } from "@/views/admin/BookingShow";
import { AdminBookingsIndex } from "@/views/admin/BookingsIndex";
import { AdminDashboard } from "@/views/admin/Dashboard";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminProfile } from "@/views/admin/Profile";
import { AdminUsers } from "@/views/admin/Users";

const view = buildView({}, { id: 1, name: "المدير", email: "a@x.test", role: "admin" }, {}, "/");
const now = new Date("2026-10-10T09:00:00Z");
const noop = async () => {};

const row = { id: 9, bookingNumber: "BK-1", bookingDate: "2026-10-10", startTime: "10:00:00", endTime: "10:30:00", durationMinutes: 30, price: "100.00", status: "confirmed", paymentStatus: "paid", clientNotes: "ملاحظة <b>", userId: 1, consultantId: 3 };
const booking = (status = "confirmed", over: Partial<AdminBooking> = {}): AdminBooking => ({
  ...toBookingView({ ...row, status } as never, consultantView({ id: 3, specializationAr: "توجيه", pricePer30Min: "1", pricePer60Min: "1", rating: "5", isFeatured: false } as never, "سارة"), now),
  user: { name: "عميل <i>", email: "c@x.test", phone: "0555" },
  consultant_notes: "داخلي",
  consultant_earnings: "80.00",
  admin_earnings: "20.00",
  paid_at: new PhpDate(now),
  consultant_email: "s@x.test",
  ...over,
});
const tx = (over: Partial<BookingTransaction> = {}): BookingTransaction => ({ id: 7, transaction_id: "bank-1", status: "success", amount: "100.00", card_type: "MADA", card_last_four: "4242", refund_status: null, ...over });
const page = <T,>(items: T[]) => ({ items, page: 1, lastPage: 2, total: 21 });

const dashboard: DashboardData = {
  totalAttempts: 1234,
  todayAttempts: 2,
  weekAttempts: 5,
  monthAttempts: 20,
  newAttempts: 3,
  totalUsers: 40,
  recentAttempts: [{ id: 5, client_name: "ضيف <x>", assessment_name: "هولاند", type_code: "RIA", status: "completed", created_ago: "منذ ساعة" }, { id: 4, client_name: "زائر", assessment_name: "x", type_code: null, status: "reviewed", created_ago: "منذ يوم" }],
  assessmentStats: [{ assessment_name: "هولاند", count: 617 }],
  topCodes: [{ type_code: "RIA", count: 4 }, { type_code: "SEC", count: 1 }],
};
const users: UsersPage = {
  ...page([
    { id: 2, name: "سارة", email: "s@x.test", role: "admin", created_at: new PhpDate(now), created_ago: "منذ ساعة", attempts_count: 3 },
    { id: 3, name: "علي", email: "a@x.test", role: "counselor", created_at: new PhpDate(now), created_ago: "منذ يوم", attempts_count: 0 },
    { id: 4, name: "ليلى", email: "l@x.test", role: "client", created_at: new PhpDate(now), created_ago: "منذ يومين", attempts_count: 0 },
  ]),
  today: 1,
  week: 2,
  month: 3,
};
const profile: ProfileUser = { id: 1, name: "المدير", email: "a@x.test", phone: null, role: "admin", created_at: new PhpDate(now), updated_at: new PhpDate(now) };

const frame = (active: string, node = <p>محتوى</p>, extra: { contentType?: string; count?: number } = {}) => (
  <AdminFrame view={view} active={active} contentType={extra.contentType} newAttemptsCount={extra.count ?? 0} now={now}>{node}</AdminFrame>
);

const pages: [string, React.ReactElement][] = [
  ["dashboard", frame("admin.dashboard", <AdminDashboard view={view} data={dashboard} now={now} />)],
  ["dashboard-empty", frame("admin.dashboard", <AdminDashboard view={view} data={{ ...dashboard, totalAttempts: 0, recentAttempts: [], assessmentStats: [], topCodes: [] }} now={now} />)],
  ["bookings", frame("admin.bookings.index", <AdminBookingsIndex view={view} bookings={page([booking(), booking("pending_approval"), booking("completed")])} />)],
  ["bookings-empty", frame("admin.bookings.index", <AdminBookingsIndex view={view} bookings={{ items: [], page: 1, lastPage: 1, total: 0 }} />)],
  ["booking-paid", frame("admin.bookings.show", <AdminBookingShow view={view} booking={booking()} transaction={tx()} updateAction={noop} />)],
  ["booking-no-tx", frame("admin.bookings.show", <AdminBookingShow view={view} booking={booking()} transaction={null} updateAction={noop} />)],
  ["booking-refunded", frame("admin.bookings.show", <AdminBookingShow view={view} booking={booking("cancelled")} transaction={tx({ status: "refunded" })} updateAction={noop} />)],
  ["booking-processing", frame("admin.bookings.show", <AdminBookingShow view={view} booking={booking()} transaction={tx({ refund_status: "processing" })} updateAction={noop} />)],
  ["booking-failed", frame("admin.bookings.show", <AdminBookingShow view={view} booking={booking()} transaction={tx({ refund_status: "failed" })} updateAction={noop} />)],
  ["profile", frame("admin.profile", <AdminProfile view={view} profile={profile} saveAction={noop} />)],
  ["users", frame("admin.users.index", <AdminUsers view={view} users={users} search="سا" />)],
  ["users-empty", frame("admin.users.index", <AdminUsers view={view} users={{ ...users, items: [], lastPage: 1, total: 0 }} />)],
];

const known = (path: string) => routeManifest.some((r) => new RegExp("^" + r.uri.replace("{ADMIN_PATH}", "control-panel").replace(/\{[^}]+\}/g, "[^/]+") + "$").test(path)) || path.startsWith("/images/");
const links = (m: string) => [...m.matchAll(/(?:href|action)="(\/[^"#?]*)/g)].map((x) => x[1]!);
const html = (name: string) => renderToStaticMarkup(pages.find(([n]) => n === name)![1]);

describe("لوحة الإدارة: العروض", () => {
  it.each(pages.map(([n, node]) => [n, node] as const))("%s: بلا بقايا PHP وروابطها حقيقية", (_n, node) => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const markup = renderToStaticMarkup(node).replace(/<script>[\s\S]*?<\/script>/g, "");
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
    expect(markup).not.toMatch(/@(if|foreach|section|csrf|switch|case|break)|\{\{|\}\}|undefined|\[object|Carbon|TODO\(blade\)|\\App/i);
    expect(markup).not.toMatch(/\bNaN\b/);
    for (const l of links(markup)) expect(known(l), l).toBe(true);
  });

  it("الإطار: الصفحة الحالية مميزة وعدّاد النتائج الجديدة وتسجيل الخروج", () => {
    const m = renderToStaticMarkup(frame("admin.bookings.show", <p>x</p>, { count: 4 }));
    expect(m).toMatch(/href="\/control-panel\/bookings" class="[^"]*bg-brand-gold/);
    expect(m).not.toMatch(/href="\/control-panel\/consultants" class="[^"]*bg-brand-gold/);
    expect(m).toContain(">4</span>");
    expect(m).toContain('action="/logout"');
    expect(m).toContain("المستخدمين");
    expect(renderToStaticMarkup(frame("admin.dashboard"))).not.toContain("animate-pulse");
  });

  it("الإطار: المحتوى المتكرر يبرز النوع الحالي والقوائم المنسدلة تُفتح في مكانها", () => {
    const m = renderToStaticMarkup(frame("admin.content.edit", <p>x</p>, { contentType: "team" }));
    expect(m).toMatch(/href="\/control-panel\/content\/team" class="[^"]*text-brand-gold/);
    expect(m).not.toMatch(/href="\/control-panel\/content\/stats" class="[^"]*text-brand-gold/);
    expect(m).toContain('x-data="{ open: true }"');
    expect(renderToStaticMarkup(frame("admin.dashboard"))).not.toContain('x-data="{ open: true }"');
  });

  it("الإطار: رابط المستخدمين للأدمن فقط", () => {
    const counselor = buildView({}, { id: 2, name: "م", email: "m@x.test", role: "counselor" }, {}, "/");
    const m = renderToStaticMarkup(<AdminFrame view={counselor} active="admin.dashboard" newAttemptsCount={0} now={now}><p /></AdminFrame>);
    expect(m).not.toContain("/control-panel/users");
  });

  it("الرئيسية: الأرقام واليوم بالعربية وأحدث النتائج مهرّبة", () => {
    const m = html("dashboard");
    expect(m).toContain("1,234");
    expect(m).toContain("مرحباً، المدير");
    expect(m).toContain("السبت");
    expect(m).toContain("2026/10/10");
    expect(m).toContain("ضيف &lt;x&gt;");
    expect(m).toContain('href="/control-panel/attempts/5"');
    expect(m).toContain("width:50%");
    expect(m).toContain("أكثر أكواد هولاند شيوعاً");
    expect(html("dashboard-empty")).toContain("لا توجد نتائج بعد");
    expect(html("dashboard-empty")).not.toContain("أكثر أكواد هولاند شيوعاً");
  });

  it("الحجوزات: القائمة وروابط التفاصيل والترقيم والمبالغ", () => {
    const m = html("bookings");
    expect(m).toContain("BK-1");
    expect(m).toContain("عميل &lt;i&gt;");
    expect(m).toContain("10:00 AM");
    expect(m).toContain('href="/control-panel/bookings/9"');
    expect(m).toContain('href="/control-panel/bookings?page=2"');
    expect(m).toContain("bg-green-100 text-green-700");
    expect(html("bookings-empty")).toContain("لا توجد حجوزات");
  });

  it("تفاصيل الحجز: نموذج التعديل بإجراء الخادم والحالات كلها", () => {
    const m = html("booking-paid");
    expect(m).toContain('name="booking_id"');
    expect(m).toContain('name="consultant_notes"');
    for (const label of ["بانتظار موافقة المستشار", "مؤكد", "مرفوض"]) expect(m).toContain(label);
    expect(m).toMatch(/<option value="confirmed" selected="">/);
    expect(m).toContain("داخلي");
    expect(m).toContain("80.00 / 20.00");
    expect(m).toContain("MADA •••• 4242");
  });

  it("تفاصيل الحجز: زر الاسترداد يظهر فقط عند الدفع الناجح وبلا استرداد جارٍ", () => {
    const refundUrl = 'action="/control-panel/payment-settings/transactions/7/refund"';
    expect(html("booking-paid")).toContain(refundUrl);
    expect(html("booking-paid")).toContain("استرداد 100.00 ر.س كاملة");
    expect(html("booking-failed")).toContain(refundUrl);
    expect(html("booking-failed")).toContain("محاولة استرداد سابقة فشلت");
    expect(html("booking-processing")).not.toContain(refundUrl);
    expect(html("booking-processing")).toContain("قيد المعالجة لدى البنك");
    expect(html("booking-refunded")).not.toContain(refundUrl);
    expect(html("booking-refunded")).toContain("تم استرداد المبلغ إلى بطاقة العميل");
    expect(html("booking-no-tx")).toContain("لا توجد معاملة بوابة لهذا الحجز");
  });

  it("الملف الشخصي والمستخدمون", () => {
    const p = html("profile");
    expect(p).toContain('value="a@x.test"');
    expect(p).toContain('name="password_confirmation"');
    const u = html("users");
    expect(u).toContain("3 اختبار");
    expect(u).toContain("لم يجرِ أي اختبار");
    expect(u).toContain("https://wa.me/966543494316?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85");
    expect(u).toContain("+");
    expect(u).toContain('href="/control-panel/attempts?user=2"');
    expect(u).not.toContain('href="/control-panel/attempts?user=3"');
    expect(u).toContain('value="سا"');
    expect(u).toContain('href="/control-panel/users?page=2"');
    expect(html("users-empty")).toContain("colSpan");
  });
});
