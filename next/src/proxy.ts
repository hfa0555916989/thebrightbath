import { NextResponse, type NextRequest } from "next/server";
import { resolveAdminPath } from "@/lib/admin-path";
import { adminPath } from "@/lib/routes";

/** Serves the admin panel at the configured ADMIN_PATH, exactly as the old site did. */
export function proxy(request: NextRequest) {
  const routing = resolveAdminPath(request.nextUrl.pathname, adminPath());

  if (routing?.action === "not_found") return new NextResponse(null, { status: 404 });
  if (routing?.action === "rewrite") {
    const url = request.nextUrl.clone();
    url.pathname = routing.to;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  // Everything except Next's own assets and static files
  matcher: ["/((?!_next/|favicon\\.png|images/|robots\\.txt).*)"],
};
