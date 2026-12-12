import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { FinanceReport, PaymentStats, TransactionView } from "@/db/adminFinance";
import { requiresAuth } from "@/lib/auth/protected";
import { buildView } from "@/views/context";
import { PhpDate } from "@/views/helpers";
import { AdminFinanceIndex } from "@/views/admin/FinanceIndex";
import { AdminFinanceSettings } from "@/views/admin/FinanceSettings";
import { AdminPaymentSettings } from "@/views/admin/PaymentSettings";
import { AdminTransactions } from "@/views/admin/Transactions";

const view = (flash = {}) => buildView({}, { id: 1, name: "المدير", email: "a@x.test", role: "admin" }, flash, "/");
const noop = async () => {};
const bad = (html: string) => expect(html).not.toMatch(/undefined|\bNaN\b|\[object/);

const report: FinanceReport = {
  todayRevenue: 100,
  monthRevenue: 1500,
  totalRevenue: 4500,
  platformEarnings: 900,
  commissionRate: 20,
  recentPayments: [{ user_name: "عميل <b>", created_at: new PhpDate(new Date("2026-10-10T09:00:00Z")), status: "completed", amount: "100.00" }],
  consultantEarnings: [{ name: "سارة", sessions_count: 3, net_earnings: 240 }],
};
const stats: PaymentStats = { total: 5, successful: 3, pending: 1, failed: 1, total_amount: "345.00" };
const t = (over: Partial<TransactionView> = {}): TransactionView => ({
  id: 7, transaction_id: "TX-7", order_id: "ORD-7", amount: "115.00", currency: "SAR", card_type: "MADA", card_last_four: "4242",
  payment_method: "neoleap", customer_email: "c@x.test", customer_phone: null, status: "success", status_label: "ناجحة", created_at: new PhpDate(new Date("2026-10-10T09:00:00Z")), refund_status: null, ...over,
});

describe("صفحات المالية", () => {
  it("التقرير المالي يعرض الأرقام ويهرّب النصوص", () => {
    const html = renderToStaticMarkup(<AdminFinanceIndex view={view()} report={report} />);
    bad(html);
    expect(html).toContain("4,500");
    expect(html).toContain("سارة");
    expect(html).not.toContain("<b>");
    expect(html).toContain("20");
  });

  it("إعدادات العمولة: الحقل بالقيمة الحالية وفي الخطأ يُعاد المُدخل", () => {
    const html = renderToStaticMarkup(<AdminFinanceSettings view={view()} commissionRate={25} saveAction={noop} />);
    bad(html);
    expect(html).toMatch(/<input[^>]*name="commission_rate"[^>]*value="25"|<input[^>]*value="25"[^>]*name="commission_rate"/);
    const err = renderToStaticMarkup(<AdminFinanceSettings view={view({ errors: { commission_rate: "نسبة العمولة مطلوبة" }, old: { commission_rate: "abc" } })} commissionRate={25} saveAction={noop} />);
    expect(err).toContain("نسبة العمولة مطلوبة");
    expect(err).toContain('value="abc"');
  });
});

describe("إعدادات الدفع", () => {
  const settings = { tranportal_id: "TP1", has_password: true, has_resource_key: true, endpoint_url: "https://bank.test/t", support_endpoint_url: "https://bank.test/s", is_sandbox: true, is_active: false };
  const render = (s: typeof settings | null = settings) =>
    renderToStaticMarkup(<AdminPaymentSettings view={view()} settings={s} transactions={[t()]} stats={stats} paymentsRequired adminNotificationEmail="ops@x.test" supervisorEmail={null} saveGatewayAction={noop} />);

  it("لا تُعرض الأسرار أبدًا، وتظهر علامة المحفوظ", () => {
    const html = render();
    bad(html);
    expect(html).toContain("✓");
    expect(html).not.toMatch(/secret-pass|0123456789abcdef/);
    expect(html).toMatch(/<input[^>]*name="tranportal_password"/);
    expect(html).not.toMatch(/<input[^>]*name="tranportal_password"[^>]*value="[^"]+"/);
  });

  it("روابط الرد والخطأ مطلقة، وأزرار Alpine، وبدون إعدادات", () => {
    process.env.APP_URL = "https://app.test";
    const html = render();
    expect(html).toContain("https://app.test/payment/neoleap/response");
    expect(html).toContain("https://app.test/payment/neoleap/error");
    expect(html).toContain("x-on:click");
    bad(render(null));
    expect(html).toContain("ops@x.test");
  });
});

describe("المعاملات", () => {
  const render = (items: TransactionView[], status = "", search = "", lastPage = 1) =>
    renderToStaticMarkup(<AdminTransactions view={view()} transactions={{ items, page: 1, lastPage, total: items.length }} status={status} search={search} />);

  it("زر الاسترداد للناجحة غير المستردة فقط", () => {
    const html = render([t(), t({ id: 8, transaction_id: "TX-8", status: "failed", status_label: "فاشلة" }), t({ id: 9, transaction_id: "TX-9", refund_status: "refunded" })]);
    bad(html);
    expect(html).toContain("/control-panel/payment-settings/transactions/7/refund");
    expect(html).not.toContain("/transactions/8/refund");
    expect(html).not.toContain("/transactions/9/refund");
  });

  it("الفلاتر تُعرض والترقيم يحافظ على الاستعلام", () => {
    const html = render([t()], "failed", "abc", 3);
    expect(html).toContain('value="abc"');
    expect(html).toMatch(/status=failed/);
    expect(html).toMatch(/search=abc/);
  });
});

describe("حماية المسارات", () => {
  it("كلها تتطلب دخولًا", () => {
    for (const p of ["/control-panel/finance", "/control-panel/finance/settings", "/control-panel/payment-settings", "/control-panel/payment-settings/transactions"]) expect(requiresAuth(p, "control-panel"), p).toBe(true);
  });
});
