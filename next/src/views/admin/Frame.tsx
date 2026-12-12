// Ported from resources/views/layouts/admin.blade.php (the body: sidebar, top bar, flash messages, footer).
import type { ReactNode } from "react";
import type { View } from "@/views/context";
import { carbon, firstChar, routeIs } from "@/views/helpers";

const CONTENT_TYPES: [string, string, string][] = [
  ["testimonials", "fas fa-quote-right", "شهادات العملاء"],
  ["services", "fas fa-cogs", "الخدمات (الرئيسية)"],
  ["service-details", "fas fa-list-ul", "الخدمات (تفصيل)"],
  ["stats", "fas fa-chart-bar", "الإحصائيات"],
  ["features", "fas fa-star", "الميزات"],
  ["steps", "fas fa-shoe-prints", 'خطوات "كيف يعمل"'],
  ["values", "fas fa-heart", "القيم"],
  ["goals", "fas fa-bullseye", "الأهداف الاستراتيجية"],
  ["team", "fas fa-users", "الفريق"],
  ["process-steps", "fas fa-calendar-check", "خطوات الاستشارات"],
];

export interface AdminFrameProps {
  view: View;
  /** the current route name (request()->routeName()), e.g. "admin.bookings.show" */
  active: string;
  /** `{type}` of the current admin.content.* route */
  contentType?: string;
  /** unreviewed results (sidebar badge) */
  newAttemptsCount: number;
  now?: Date;
  children: ReactNode;
}

export function AdminFrame({ view, active, contentType, newAttemptsCount, now = new Date(), children }: AdminFrameProps) {
  const { route, site_image, user, flash } = view;
  const link = (on: boolean) => `flex items-center gap-3 px-4 py-3 rounded-xl transition ${on ? "bg-brand-gold text-brand-dark" : "text-gray-300 hover:bg-white/10 hover:text-white"}`;
  const toggle = (open: boolean) => ({ "x-data": `{ open: ${open} }` });
  const group = "flex items-center justify-between w-full px-4 py-3 rounded-xl text-gray-300 hover:bg-white/10 hover:text-white transition";
  const sub = "flex items-center gap-2 px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition text-sm";
  const chevron = <i className="fas fa-chevron-down transform transition" {...{ ":class": "open ? 'rotate-180' : ''" }}></i>;

  return (
    <>
      <div className="flex min-h-screen" {...{ "x-data": "{ sidebarOpen: true, mobileSidebar: false }" }}>
        <aside className="fixed lg:sticky top-0 right-0 h-screen w-64 bg-brand-navy shadow-xl z-50 transition-transform duration-300" {...{ ":class": "{'translate-x-0': mobileSidebar, 'translate-x-full lg:translate-x-0': !mobileSidebar}" }}>
          <div className="h-16 flex items-center justify-between px-6 border-b border-white/10">
            <a href={route("admin.dashboard")} className="flex items-center">
              <img src={site_image("site_logo", "images/bright-path-logo.png")} alt="الطريق المشرق - Bright Path" className="h-14 w-auto" />
            </a>
            <button {...{ "x-on:click": "mobileSidebar = false" }} className="lg:hidden text-gray-400 hover:text-white">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <nav className="p-4 sidebar-scroll overflow-y-auto h-[calc(100vh-4rem)]">
            <div className="space-y-2">
              <a href={route("admin.dashboard")} className={link(routeIs(active, "admin.dashboard"))}>
                <i className="fas fa-home w-5"></i>
                <span>لوحة التحكم</span>
              </a>

              <div className="border-t border-white/10 pt-3 mt-3">
                <p className="text-xs text-gray-500 px-4 pb-2 uppercase tracking-wider">إدارة المحتوى</p>
              </div>

              <a href={route("admin.site-settings.index")} className={link(routeIs(active, "admin.site-settings*"))}>
                <i className="fas fa-palette w-5"></i>
                <span>إعدادات الموقع</span>
              </a>

              <div {...toggle(routeIs(active, "admin.content*"))}>
                <button {...{ "x-on:click": "open = !open" }} className={group}>
                  <div className="flex items-center gap-3">
                    <i className="fas fa-layer-group w-5"></i>
                    <span>المحتوى المتكرر</span>
                  </div>
                  {chevron}
                </button>
                <div className="mr-4 mt-1 space-y-1" style={routeIs(active, "admin.content*") ? undefined : { display: "none" }} {...{ "x-show": "open", "x-collapse": "" }}>
                  {CONTENT_TYPES.map(([type, icon, label]) => (
                    <a key={type} href={route("admin.content.index", { type })} className={`flex items-center gap-2 px-4 py-2 rounded-lg hover:text-white hover:bg-white/5 transition text-sm ${routeIs(active, "admin.content.*") && contentType === type ? "text-brand-gold" : "text-gray-400"}`}>
                      <i className={`${icon} w-4`}></i> {label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-3 mt-3">
                <p className="text-xs text-gray-500 px-4 pb-2 uppercase tracking-wider">إدارة العمليات</p>
              </div>

              <div {...toggle(routeIs(active, "admin.assessments*"))}>
                <button {...{ "x-on:click": "open = !open" }} className={group}>
                  <div className="flex items-center gap-3">
                    <i className="fas fa-clipboard-list w-5"></i>
                    <span>الاختبارات</span>
                  </div>
                  {chevron}
                </button>
                <div className="mr-4 mt-2 space-y-1" style={routeIs(active, "admin.assessments*") ? undefined : { display: "none" }} {...{ "x-show": "open", "x-collapse": "" }}>
                  <a href={route("admin.assessments.index")} className={sub}>
                    <i className="fas fa-list w-4"></i>
                    قائمة الاختبارات
                  </a>
                  <a href={route("admin.assessments.create")} className={sub}>
                    <i className="fas fa-plus w-4"></i>
                    إضافة اختبار
                  </a>
                </div>
              </div>

              <a href={route("admin.attempts.index")} className={`flex items-center justify-between px-4 py-3 rounded-xl transition ${routeIs(active, "admin.attempts*") ? "bg-brand-gold text-brand-dark" : "text-gray-300 hover:bg-white/10 hover:text-white"}`}>
                <div className="flex items-center gap-3">
                  <i className="fas fa-chart-bar w-5"></i>
                  <span>نتائج الاختبارات</span>
                </div>
                {newAttemptsCount > 0 ? <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">{newAttemptsCount}</span> : null}
              </a>

              <a href={route("admin.consultants.index")} className={link(routeIs(active, "admin.consultants*"))}>
                <i className="fas fa-user-tie w-5"></i>
                <span>المستشارين</span>
              </a>

              <a href={route("admin.bookings.index")} className={link(routeIs(active, "admin.bookings*"))}>
                <i className="fas fa-calendar-check w-5"></i>
                <span>الحجوزات</span>
              </a>

              <a href={route("admin.finance.index")} className={link(routeIs(active, "admin.finance*"))}>
                <i className="fas fa-coins w-5"></i>
                <span>التقارير المالية</span>
              </a>

              <a href={route("admin.payment-settings.index")} className={link(routeIs(active, "admin.payment-settings.index"))}>
                <i className="fas fa-credit-card w-5"></i>
                <span>إعدادات الدفع</span>
              </a>
              <a href={route("admin.payment-settings.transactions")} className={link(routeIs(active, "admin.payment-settings.transactions"))}>
                <i className="fas fa-receipt w-5"></i>
                <span>المعاملات والاسترداد</span>
              </a>

              <a href={route("admin.analysis-models.index")} className={link(routeIs(active, "admin.analysis-models*"))}>
                <i className="fas fa-table w-5"></i>
                <span>نماذج التحليل الوظيفي</span>
              </a>

              <div {...toggle(routeIs(active, "admin.book-chapters*"))}>
                <button {...{ "x-on:click": "open = !open" }} className={group}>
                  <div className="flex items-center gap-3">
                    <i className="fas fa-book w-5"></i>
                    <span>مكتبتنا</span>
                  </div>
                  {chevron}
                </button>
                <div className="mr-4 mt-2 space-y-1" style={routeIs(active, "admin.book-chapters*") ? undefined : { display: "none" }} {...{ "x-show": "open", "x-collapse": "" }}>
                  <a href={route("admin.book-chapters.index")} className={sub}>
                    <i className="fas fa-list w-4"></i>
                    قائمة الفصول
                  </a>
                  <a href={route("admin.book-chapters.create")} className={sub}>
                    <i className="fas fa-plus w-4"></i>
                    إضافة فصل
                  </a>
                </div>
              </div>

              <div className="border-t border-white/10 my-4"></div>

              {user?.role === "admin" ? (
                <a href={route("admin.users.index")} className={link(routeIs(active, "admin.users*"))}>
                  <i className="fas fa-users w-5"></i>
                  <span>المستخدمين</span>
                </a>
              ) : null}

              <a href={route("admin.logo.index")} className={link(routeIs(active, "admin.logo*"))}>
                <i className="fas fa-image w-5"></i>
                <span>الشعار</span>
              </a>

              <a href={route("admin.settings")} className={link(routeIs(active, "admin.settings*"))}>
                <i className="fas fa-cog w-5"></i>
                <span>الإعدادات</span>
              </a>

              <a href={route("home")} target="_blank" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-white/10 hover:text-white transition">
                <i className="fas fa-external-link-alt w-5"></i>
                <span>عرض الموقع</span>
              </a>
            </div>
          </nav>
        </aside>

        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" style={{ display: "none" }} {...{ "x-show": "mobileSidebar", "x-on:click": "mobileSidebar = false" }}></div>

        <div className="flex-1 flex flex-col min-h-screen">
          <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 sticky top-0 z-30">
            <button {...{ "x-on:click": "mobileSidebar = true" }} className="lg:hidden text-brand-dark">
              <i className="fas fa-bars text-xl"></i>
            </button>

            <h1 className="text-lg font-bold text-brand-dark hidden lg:block">لوحة التحكم</h1>

            <div className="flex items-center gap-4">
              <button className="relative text-brand-textMuted hover:text-brand-DEFAULT transition">
                <i className="fas fa-bell text-xl"></i>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-red text-white text-xs rounded-full flex items-center justify-center">3</span>
              </button>

              <div className="relative" {...{ "x-data": "{ open: false }" }}>
                <button {...{ "x-on:click": "open = !open" }} className="flex items-center gap-3 hover:bg-brand-light px-3 py-2 rounded-lg transition">
                  <div className="w-10 h-10 bg-brand-gold rounded-full flex items-center justify-center text-brand-dark font-bold">{firstChar(user?.name ?? "A")}</div>
                  <div className="hidden sm:block text-right">
                    <div className="font-medium text-brand-dark text-sm">{user?.name ?? "المدير"}</div>
                    <div className="text-xs text-brand-textMuted">{user?.role ?? "admin"}</div>
                  </div>
                  <i className="fas fa-chevron-down text-brand-textMuted text-xs"></i>
                </button>

                <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-brand-border py-2 z-50" style={{ display: "none" }} {...{ "x-show": "open", "x-on:click.away": "open = false", "x-transition": "" }}>
                  <a href={route("admin.profile")} className="flex items-center gap-2 px-4 py-2 text-brand-textMuted hover:bg-brand-light hover:text-brand-dark transition">
                    <i className="fas fa-user w-4"></i>
                    الملف الشخصي
                  </a>
                  <div className="border-t border-brand-border my-2"></div>
                  <form method="POST" action={route("logout")}>
                    <button type="submit" className="w-full flex items-center gap-2 px-4 py-2 text-brand-red hover:bg-red-50 transition">
                      <i className="fas fa-sign-out-alt w-4"></i>
                      تسجيل الخروج
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-6">
            {flash.success ? (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                <i className="fas fa-check-circle"></i>
                {flash.success}
              </div>
            ) : null}

            {flash.error ? (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                <i className="fas fa-exclamation-circle"></i>
                {flash.error}
              </div>
            ) : null}

            {children}
          </main>

          <footer className="bg-white border-t border-brand-border py-4 px-6 text-center text-sm text-brand-textMuted">
            &copy; {carbon(now).format("Y")} الطريق المشرق للتدريب والتطوير. جميع الحقوق محفوظة.
          </footer>
        </div>
      </div>
    </>
  );
}
