import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { buildView, sameSiteReferer, type View } from "@/views/context";
import { decodeFlash, encodeFlash, safeOld } from "@/views/flash";
import { cssObject, escapeHtml, highlightWord, numberFormat, siteImageOf, storageAsset, strLimit } from "@/views/helpers";
import { toContentItemView } from "@/db/publicContent";
import { PublicChrome } from "@/views/PublicChrome";
import { Home } from "@/views/Home";
import { Contact } from "@/views/Contact";
import { About } from "@/views/pages/About";
import { Privacy } from "@/views/pages/Privacy";
import { Services } from "@/views/pages/Services";
import { StrategicGoals } from "@/views/pages/StrategicGoals";
import { Terms } from "@/views/pages/Terms";
import { Values } from "@/views/pages/Values";
import { VisionMission } from "@/views/pages/VisionMission";
import { routeManifest } from "@/lib/route-manifest";
import { consultantView, toBookingView, type BookingView } from "@/db/consultations";
import { Confirmation } from "@/views/consultations/Confirmation";
import { ConsultationsIndex } from "@/views/consultations/Index";
import { MyBookings } from "@/views/consultations/MyBookings";
import { BookingPayment } from "@/views/consultations/Payment";
import { ConsultantShow } from "@/views/consultations/Show";
import { WaitingApproval } from "@/views/consultations/WaitingApproval";
import { PaymentFailed } from "@/views/payment/Failed";
import { PaymentPending } from "@/views/payment/Pending";
import { PaymentSuccess } from "@/views/payment/Success";
import { PhpDate } from "@/views/helpers";

const view = (settings: Record<string, string> = {}, user: View["user"] = null, flash = {}): View => buildView(settings, user, flash, "/back");

const item = (over: Partial<Parameters<typeof toContentItemView>[0]> = {}) =>
  toContentItemView({
    id: 1, type: "stat", page: "home", title: "عنوان", subtitle: "فرعي", body: "نص", image: "uploads/content/a.jpg", icon: "fas fa-star",
    color: "#112233", link: null, order: 0, isActive: true, meta: { rating: 4.5, sub_goals: ["هدف أ", "هدف ب"], avatar_letter: "س" },
    createdAt: new Date(), updatedAt: new Date(), ...over,
  });

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

/** Every internal href in the markup must be a real URL of the old site (route manifest). */
function internalLinks(markup: string): string[] {
  return [...markup.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]!);
}
const knownUrl = (path: string): boolean => {
  const admin = (process.env.ADMIN_PATH ?? "control-panel").replace(/^\/+|\/+$/g, "");
  const matches = routeManifest.some((r) => new RegExp("^" + r.uri.replace("{ADMIN_PATH}", admin).replace(/\{[^}]+\}/g, "[^/]+") + "$").test(path));
  return matches || path === "/back" || path.startsWith("/images/") || path.startsWith("/uploads/");
};

describe("view helpers", () => {
  it("formats numbers like PHP number_format", () => {
    expect(numberFormat(1234567)).toBe("1,234,567");
    expect(numberFormat(1234.5, 2)).toBe("1,234.50");
    expect(numberFormat(null)).toBe("0");
  });

  it("turns inline css into a style object", () => {
    expect(cssObject("background-color: #fff; --x: 1")).toEqual({ backgroundColor: "#fff", "--x": "1" });
  });

  it("escapes the hero title before highlighting the gold word", () => {
    expect(highlightWord("اكتشف <b>ميولك</b>", "ميولك")).toBe('اكتشف &lt;b&gt;<span class="text-brand-gold">ميولك</span>&lt;/b&gt;');
    expect(highlightWord("a", "")).toBe("a");
  });

  it("limits text like Str::limit", () => {
    expect(strLimit("abcdef", 3)).toBe("abc...");
    expect(strLimit("abc", 3)).toBe("abc");
    expect(strLimit(null)).toBe("");
  });

  it("resolves uploaded files and the default site images", () => {
    expect(storageAsset("uploads/x/y.png")).toBe("/uploads/x/y.png");
    expect(storageAsset("https://cdn.example/a.png")).toBe("https://cdn.example/a.png");
    expect(storageAsset(null)).toBe("");
    expect(siteImageOf({ site_logo: "uploads/site/l.png" }, "site_logo", "images/logo.png")).toBe("/uploads/site/l.png");
    expect(siteImageOf({}, "site_logo", "images/logo.png")).toBe("/images/logo.png");
    expect(escapeHtml(`<a href="x">'&`)).toBe("&lt;a href=&quot;x&quot;&gt;&#039;&amp;");
  });

  it("only goes 'back' to a page of this site", () => {
    expect(sameSiteReferer("https://thebrightbath.com/about?x=1", "https://thebrightbath.com")).toBe("/about?x=1");
    expect(sameSiteReferer("https://evil.example/phish", "https://thebrightbath.com")).toBe("/");
    expect(sameSiteReferer("javascript:alert(1)", "https://thebrightbath.com")).toBe("/");
    expect(sameSiteReferer(null, "https://thebrightbath.com")).toBe("/");
  });
});

describe("flash messages", () => {
  it("round-trips and survives garbage", () => {
    const flash = { success: "تم", errors: { email: "خطأ" }, old: { email: "a@b.c" } };
    expect(decodeFlash(encodeFlash(flash))).toEqual(flash);
    expect(decodeFlash("%E0%A4%A")).toEqual({});
    expect(decodeFlash(encodeURIComponent("[1,2]"))).toEqual({});
    expect(decodeFlash(null)).toEqual({});
  });

  it("never keeps passwords in old input", () => {
    expect(safeOld({ email: "a@b.c", password: "secret", password_confirmation: "secret", code: "123456", n: 5 })).toEqual({ email: "a@b.c" });
  });

  it("exposes errors and old input like Blade", () => {
    const v = view({}, null, { errors: { email: "البريد مطلوب" }, old: { email: "x@y.z" } });
    expect(v.errors.email?.[0]).toBe("البريد مطلوب");
    expect(Boolean(v.errors.name)).toBe(false);
    expect(Object.values(v.errors).flat()).toEqual(["البريد مطلوب"]);
    expect(v.old("email")).toBe("x@y.z");
    expect(v.old("name", "د")).toBe("د");
  });
});

describe("public layout chrome", () => {
  it("shows login/register to guests and the right dashboard per role", () => {
    const guest = html(<PublicChrome view={view()}>x</PublicChrome>);
    expect(guest).toContain('href="/register"');
    expect(guest).toContain('href="/auth/access"');
    expect(guest).not.toContain("user-dropdown-btn");

    const admin = html(<PublicChrome view={view({}, { id: 1, name: "مدير", email: "a@a.a", role: "admin" })}>x</PublicChrome>);
    expect(admin).toContain("لوحة الإدارة");
    expect(admin).toContain('action="/logout"');

    const client = html(<PublicChrome view={view({}, { id: 2, name: "عميل", email: "c@c.c", role: "client" })}>x</PublicChrome>);
    expect(client).toContain('href="/dashboard"');
  });

  it("escapes the user's name", () => {
    const markup = html(<PublicChrome view={view({}, { id: 3, name: "<img src=x onerror=alert(1)>", email: "e@e.e", role: "client" })}>x</PublicChrome>);
    expect(markup).not.toContain("<img src=x");
    expect(markup).toContain("&lt;img src=x");
  });

  it("renders the page inside <main> and can hide the newsletter", () => {
    const withNews = html(<PublicChrome view={view()}>صفحة</PublicChrome>);
    expect(withNews).toContain("<main>صفحة</main>");
    expect(withNews).toContain("اشترك الآن");
    expect(html(<PublicChrome view={view()} hideNewsletter>x</PublicChrome>)).not.toContain("اشترك الآن");
  });

  it("uses the contact details from the site settings", () => {
    const markup = html(<PublicChrome view={view({ phone: "+966 50 000 0000", whatsapp: "966500000000" })}>x</PublicChrome>);
    expect(markup).toContain("+966 50 000 0000");
    expect(markup).toContain("https://wa.me/966500000000");
  });
});

describe("page templates", () => {
  const v = view({ hero_title_1: "اكتشف <ميولك>", hero_gold_word: "ميولك" });
  const pages: [string, React.ReactElement][] = [
    ["home", <Home key="h" view={v} stats={[item()]} features={[item({ type: "feature" })]} testimonials={[item({ type: "testimonial" })]}
      analysisModels={[{ id: 1, slug: "swot", name: "SWOT", description: "وصف", icon: "fa-table", color: "#123456", views_count: 1200, downloads_count: 3 }]} />],
    ["about", <About key="a" view={v} teamItems={[item({ type: "team", title: "<b>سارة</b>" })]} />],
    ["vision", <VisionMission key="vm" view={v} />],
    ["goals", <StrategicGoals key="g" view={v} goals={[item({ type: "goal" })]} />],
    ["values", <Values key="v" view={v} values={[item({ type: "value" })]} />],
    ["services", <Services key="s" view={v} />],
    ["terms", <Terms key="t" view={v} />],
    ["privacy", <Privacy key="p" view={v} />],
    ["contact", <Contact key="c" view={v} email="x@y.z" />],
  ];

  it.each(pages)("%s renders without leftovers of PHP/Blade", (_name, element) => {
    const markup = html(element);
    expect(markup.length).toBeGreaterThan(1000);
    expect(markup).not.toMatch(/\[object Object\]|undefined|@(if|foreach|php|endif)|\{\{|\$[a-z]+->/);
  });

  it.each(pages)("%s only links to URLs of the old site", (_name, element) => {
    const bad = internalLinks(html(element)).filter((p) => !knownUrl(p));
    expect(bad).toEqual([]);
  });

  it("home highlights the gold word without letting titles inject markup", () => {
    const markup = html(pages[0]![1]);
    expect(markup).toContain('<span class="text-brand-gold">ميولك</span>');
    expect(markup).not.toContain("<ميولك>");
    expect(markup).toContain("/analysis-models/swot");
    expect(markup).toContain("1,200");
  });

  it("about escapes team member names", () => {
    const markup = html(pages[1]![1]);
    expect(markup).toContain("&lt;b&gt;سارة&lt;/b&gt;");
  });

  it("goals list their sub-goals and numbering", () => {
    const markup = html(pages[3]![1]);
    expect(markup).toContain("هدف أ");
    expect(markup).toContain("هدف ب");
  });

  it("contact prefills the email without breaking out of the script", () => {
    const markup = html(<Contact view={v} email={"a'</script><script>x"} />);
    expect(markup).not.toContain("</script><script>x");
  });
});

describe("booking & payment pages", () => {
  const consultant = consultantView({ id: 3, specializationAr: "التوجيه", bioAr: "<b>نبذة</b>", photo: null, pricePer30Min: "100.00", pricePer60Min: "180.00", experienceYears: 5, totalSessions: 9, reviewsCount: 2, rating: "4.5", isFeatured: true } as never, "سارة <i>");
  const booking = (over: Partial<BookingView> = {}): BookingView => ({
    ...toBookingView({ id: 9, bookingNumber: "BK-1", bookingDate: "2026-10-10", startTime: "10:00:00", endTime: "10:30:00", durationMinutes: 30, price: "100.00", status: "approved", paymentStatus: "pending", clientNotes: null, userId: 1, consultantId: 3 } as never, consultant, new Date("2026-10-01T00:00:00Z")),
    ...over,
  });
  const v = view({}, { id: 1, name: "عميل", email: "c@x.test", role: "client" });
  const pages: [string, React.ReactElement][] = [
    ["index", <ConsultationsIndex view={v} consultants={{ items: [consultant], page: 1, lastPage: 2, total: 13 }} />],
    ["show", <ConsultantShow view={v} consultant={consultant} availableSlots={[{ date: "2026-10-10", day_name: "السبت", formatted_date: "10/10/2026", slots: [{ start: "10:00", end: "10:30", formatted: "10:00 AM" }] }]} />],
    ["waiting", <WaitingApproval view={v} booking={booking({ status: "pending_approval" })} paymentsRequired />],
    ["payment", <BookingPayment view={v} booking={booking()} gatewayConfigured />],
    ["confirmation", <Confirmation view={v} booking={booking({ status: "confirmed", payment_status: "paid" })} />],
    ["mine", <MyBookings view={v} upcomingBookings={[booking()]} pastBookings={[]} />],
    ["success", <PaymentSuccess view={v} transaction={{ transaction_id: "T1", amount: "100.00", currency: "SAR", paid_at: new PhpDate(new Date("2026-10-01T10:00:00Z")) }} />],
    ["failed", <PaymentFailed view={v} error="رُفضت البطاقة" />],
    ["pending", <PaymentPending view={v} />],
  ];

  it.each(pages.map(([name, node]) => [name, node] as const))("%s: no leftover PHP and only real URLs", (_name, node) => {
    // React drops (and warns about) attribute names it cannot render, such as Alpine's "@click".
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const markup = html(node);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
    expect(markup).not.toMatch(/@(if|foreach|section|csrf)|\{\{|\}\}|undefined|\[object/i);
    for (const link of internalLinks(markup)) expect(knownUrl(link), link).toBe(true);
  });

  it("keeps Alpine event handlers (x-on:) that '@' attributes would lose", () => {
    expect(html(pages[5]![1])).toContain("x-on:submit=");
    expect(html(pages[1]![1])).toContain("x-on:change=");
    expect(html(<Contact view={v} />)).toContain("x-on:click=");
  });

  it("escapes the consultant's name and points forms at the real URLs", () => {
    const show = html(pages[1]![1]);
    expect(show).toContain("سارة &lt;i&gt;");
    expect(show).toContain('action="/consultations/3/book"');
    const mine = html(pages[5]![1]);
    expect(mine).toContain('action="/booking/9/cancel"');
  });

  it("shows the transaction on success and the bank's reason on failure", () => {
    expect(html(pages[6]![1])).toContain("T1");
    expect(html(pages[7]![1])).toContain("رُفضت البطاقة");
    expect(html(<PaymentFailed view={v} />)).not.toContain("رُفضت");
  });

  it("the payment page posts to /pay only for an approved, unpaid booking", () => {
    expect(html(pages[3]![1])).toContain('action="/booking/9/pay"');
  });
});
