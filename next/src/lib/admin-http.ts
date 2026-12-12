import { NextResponse } from "next/server";
import { canAccessAdmin, type Role } from "@/lib/auth/access";
import { forbidden, sameOrigin } from "@/lib/auth/http";
import { currentUser } from "@/lib/auth/session-cookie";
import { go } from "@/lib/booking-http";
import { routePath } from "@/lib/routes";
import { nowOf, type Ctx } from "@/services/context";

/** The `auth` + `admin` middleware for a form post (admins only; others go home with a message, guests to login). */
export async function withAdmin(ctx: Ctx, request: Request, run: (userId: number) => Promise<NextResponse>): Promise<NextResponse> {
  if (!sameOrigin(request)) return forbidden();
  const user = await currentUser(ctx.db, request, nowOf(ctx));
  if (!user) return go(request, routePath("login"));
  if (!canAccessAdmin({ role: user.role as Role })) {
    if ((request.headers.get("accept") ?? "").includes("application/json")) return NextResponse.json({ message: "غير مصرح بالوصول" }, { status: 403 });
    return go(request, routePath("home"), { error: "غير مصرح لك بالوصول إلى لوحة التحكم" });
  }
  return run(user.id);
}
