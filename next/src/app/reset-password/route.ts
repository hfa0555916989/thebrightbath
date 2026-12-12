import { backOf, forbidden, formOf, respond, sameOrigin } from "@/lib/auth/http";
import { routePath } from "@/lib/routes";
import { applyPasswordReset } from "@/services/auth";
import { runtimeContext } from "@/services/runtime";

/** POST /reset-password (the form itself is the page at /reset-password/{token}) */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  return respond(request, await applyPasswordReset(runtimeContext(), await formOf(request), backOf(request, routePath("password.forgot"))));
}
