import { backOf, forbidden, formOf, respond, sameOrigin } from "@/lib/auth/http";
import { routePath } from "@/lib/routes";
import { resendActivation } from "@/services/auth";
import { runtimeContext } from "@/services/runtime";

/** POST /resend-verification */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  return respond(request, await resendActivation(runtimeContext(), await formOf(request), backOf(request, routePath("login"))));
}
