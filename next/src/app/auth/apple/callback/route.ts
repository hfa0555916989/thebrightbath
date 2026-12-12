import { NextResponse } from "next/server";
import { appleFromEnv } from "@/lib/auth/apple";
import { formOf, respond, visitorOf } from "@/lib/auth/http";
import { appleCallback } from "@/services/social";
import { runtimeContext } from "@/services/runtime";

/**
 * POST /auth/apple/callback — Apple posts back cross-site, so there is no Origin check:
 * the encrypted, time-limited `state` we issued is what proves the request is ours.
 */
export async function POST(request: Request) {
  const outcome = await appleCallback(runtimeContext(), appleFromEnv(), await formOf(request), visitorOf(request));
  if ("disabled" in outcome) return new NextResponse(null, { status: 404 });
  return respond(request, outcome);
}
