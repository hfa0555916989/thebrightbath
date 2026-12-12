import { NextResponse, type NextRequest } from "next/server";
import { resolveAdminPath } from "@/lib/admin-path";
import { INTENDED_COOKIE } from "@/lib/auth/flow";
import { requiresAuth } from "@/lib/auth/protected";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { routePath, adminPath } from "@/lib/routes";
import { FLASH_COOKIE, FLASH_HEADER, PATH_HEADER } from "@/views/flash";
import { noticeFlash } from "@/views/notices";

/** Serves the admin panel at the configured ADMIN_PATH, exactly as the old site did. */
export function proxy(request: NextRequest) {
  const routing = resolveAdminPath(request.nextUrl.pathname, adminPath());

  if (routing?.action === "not_found") return new NextResponse(null, { status: 404 });

  // The `auth` middleware: guests go to the login page and come back afterwards.
  if (request.method === "GET" && !request.cookies.get(SESSION_COOKIE) && requiresAuth(request.nextUrl.pathname, adminPath())) {
    const response = NextResponse.redirect(new URL(routePath("login"), request.url));
    response.cookies.set(INTENDED_COOKIE, request.nextUrl.pathname + request.nextUrl.search, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/", maxAge: 3600 });
    return response;
  }
  if (routing?.action === "rewrite") {
    const url = request.nextUrl.clone();
    url.pathname = routing.to;
    return NextResponse.rewrite(url);
  }

  // One-time flash message: hand it to this render, then delete the cookie.
  const flash = request.cookies.get(FLASH_COOKIE)?.value;
  if (flash) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(FLASH_HEADER, flash);
    requestHeaders.set(PATH_HEADER, request.nextUrl.pathname);
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.cookies.delete(FLASH_COOKIE);
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(FLASH_HEADER); // never trust a client-sent value
  const notice = noticeFlash(request.nextUrl.searchParams.get("notice"));
  if (notice) requestHeaders.set(FLASH_HEADER, notice);
  requestHeaders.set(PATH_HEADER, request.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // Everything except Next's own assets and static files
  matcher: ["/((?!_next/|favicon\\.png|images/|robots\\.txt).*)"],
};
