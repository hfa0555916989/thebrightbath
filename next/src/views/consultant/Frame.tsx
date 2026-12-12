// Ported from resources/views/layouts/consultant.blade.php (the body: sidebar, top bar, flash messages).
import type { ReactNode } from "react";
import type { View } from "@/views/context";

export type PanelPage = "consultant.dashboard" | "consultant.pending-requests" | "consultant.sessions" | "consultant.schedule" | "consultant.earnings" | "consultant.profile" | "consultant.client-details";

export function ConsultantFrame({ view, title, active, pendingCount, children }: { view: View; title: string; active: PanelPage; pendingCount: number; children: ReactNode }) {
  const { route, site_image, user, flash } = view;
  const link = (name: PanelPage) => `flex items-center gap-3 px-4 py-3 rounded-xl transition ${active === name ? "bg-brand-gold text-brand-dark" : "text-gray-300 hover:bg-white/10 hover:text-white"}`;
  const initial = [...(user?.name ?? "")][0] ?? "";

  return (
    <>
      <div className="flex min-h-screen" {...{ "x-data": "{ sidebarOpen: true, mobileSidebar: false }" }}>
        <aside className="fixed lg:sticky top-0 right-0 h-screen w-64 bg-brand-navy shadow-xl z-50 transition-transform duration-300" {...{ ":class": "{'translate-x-0': mobileSidebar, 'translate-x-full lg:translate-x-0': !mobileSidebar}" }}>
          <div className="h-16 flex items-center justify-between px-6 border-b border-white/10">
            <a href={route("consultant.dashboard")} className="flex items-center">
              <img src={site_image("site_logo", "images/bright-path-logo.png")} alt="الطريق المشرق - Bright Path" className="h-14 w-auto" />
            </a>
            <button {...{ "x-on:click": "mobileSidebar = false" }} className="lg:hidden text-gray-400 hover:text-white">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <nav className="p-4 sidebar-scroll overflow-y-auto h-[calc(100vh-4rem)]">
            <div className="space-y-2">
              <a href={route("consultant.dashboard")} className={link("consultant.dashboard")}>
                <i className="fas fa-home w-5"></i>
                <span>الرئيسية</span>
              </a>

              <a href={route("consultant.pending-requests")} className={`${link("consultant.pending-requests")} justify-between`.replace("gap-3 ", "")}>
                <div className="flex items-center gap-3">
                  <i className="fas fa-inbox w-5"></i>
                  <span>طلبات الحجز</span>
                </div>
                {pendingCount > 0 ? <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">{pendingCount}</span> : null}
              </a>

              <a href={route("consultant.sessions")} className={link("consultant.sessions")}>
                <i className="fas fa-calendar-check w-5"></i>
                <span>جلساتي</span>
              </a>

              <a href={route("consultant.schedule")} className={link("consultant.schedule")}>
                <i className="fas fa-clock w-5"></i>
                <span>جدول المواعيد</span>
              </a>

              <a href={route("consultant.earnings")} className={link("consultant.earnings")}>
                <i className="fas fa-coins w-5"></i>
                <span>أرباحي</span>
              </a>

              <div className="border-t border-white/10 my-4"></div>

              <a href={route("consultant.profile")} className={link("consultant.profile")}>
                <i className="fas fa-user-cog w-5"></i>
                <span>الملف الشخصي</span>
              </a>

              <a href={route("home")} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-white/10 hover:text-white transition">
                <i className="fas fa-external-link-alt w-5"></i>
                <span>العودة للموقع</span>
              </a>
            </div>
          </nav>
        </aside>

        <div className="flex-1 lg:mr-0">
          <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 sticky top-0 z-40">
            <button {...{ "x-on:click": "mobileSidebar = true" }} className="lg:hidden text-gray-600 hover:text-brand-dark">
              <i className="fas fa-bars text-xl"></i>
            </button>

            <h1 className="text-lg font-bold text-gray-800 hidden lg:block">{title}</h1>

            <div className="flex items-center gap-4">
              {pendingCount > 0 ? (
                <a href={route("consultant.pending-requests")} className="relative text-gray-600 hover:text-brand-gold">
                  <i className="fas fa-bell text-xl"></i>
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{pendingCount}</span>
                </a>
              ) : null}

              <div className="relative" {...{ "x-data": "{ open: false }" }}>
                <button {...{ "x-on:click": "open = !open" }} className="flex items-center gap-2 text-gray-700 hover:text-brand-dark">
                  <div className="w-9 h-9 bg-gradient-to-br from-brand-gold to-amber-500 rounded-full flex items-center justify-center text-white font-bold">{initial}</div>
                  <span className="hidden md:inline font-medium">{user?.name}</span>
                  <i className="fas fa-chevron-down text-xs"></i>
                </button>

                <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-2 border border-gray-100" style={{ display: "none" }} {...{ "x-show": "open", "x-on:click.away": "open = false", "x-transition": "" }}>
                  <a href={route("consultant.profile")} className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50">
                    <i className="fas fa-user w-4"></i>
                    الملف الشخصي
                  </a>
                  <hr className="my-2" />
                  <form method="POST" action={route("logout")}>
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 w-full text-right">
                      <i className="fas fa-sign-out-alt w-4"></i>
                      تسجيل الخروج
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </header>

          <main className="p-6">
            {flash.success ? (
              <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <i className="fas fa-check-circle"></i>
                  {flash.success}
                </div>
              </div>
            ) : null}

            {flash.error ? (
              <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <i className="fas fa-exclamation-circle"></i>
                  {flash.error}
                </div>
              </div>
            ) : null}

            {children}
          </main>
        </div>

        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" style={{ display: "none" }} {...{ "x-show": "mobileSidebar", "x-on:click": "mobileSidebar = false" }}></div>
      </div>
    </>
  );
}
