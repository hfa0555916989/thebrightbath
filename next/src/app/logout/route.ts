import { forbidden, respond, sameOrigin, visitorOf } from "@/lib/auth/http";
import { logout } from "@/services/auth";
import { runtimeContext } from "@/services/runtime";

/** POST /logout */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  return respond(request, await logout(runtimeContext(), visitorOf(request)));
}
