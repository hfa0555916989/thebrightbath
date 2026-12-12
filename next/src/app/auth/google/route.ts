import { NextResponse } from "next/server";
import { OAUTH_STATE_COOKIE } from "@/lib/auth/flow";
import { googleFromEnv } from "@/lib/auth/google";
import { googleStart } from "@/services/social";

/** GET /auth/google — send the browser to Google (404 when the keys are not set). */
export async function GET() {
  const start = googleStart(googleFromEnv());
  if ("disabled" in start) return new NextResponse(null, { status: 404 });

  const response = NextResponse.redirect(start.redirect, 302);
  response.cookies.set(OAUTH_STATE_COOKIE, start.state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/auth/google", maxAge: 600 });
  return response;
}
