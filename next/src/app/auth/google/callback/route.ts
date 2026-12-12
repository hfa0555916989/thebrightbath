import { NextResponse } from "next/server";
import { OAUTH_STATE_COOKIE } from "@/lib/auth/flow";
import { googleFromEnv } from "@/lib/auth/google";
import { respond, visitorOf } from "@/lib/auth/http";
import { cookieValue } from "@/lib/auth/session-cookie";
import { googleCallback } from "@/services/social";
import { runtimeContext } from "@/services/runtime";

/** GET /auth/google/callback */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const outcome = await googleCallback(
    runtimeContext(),
    googleFromEnv(),
    { code: query.get("code"), state: query.get("state"), error: query.get("error") },
    cookieValue(request.headers.get("cookie"), OAUTH_STATE_COOKIE),
    visitorOf(request),
  );
  if ("disabled" in outcome) return new NextResponse(null, { status: 404 });

  const response = respond(request, outcome);
  response.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/auth/google", maxAge: 0 });
  return response;
}
