import { NextResponse } from "next/server";
import { appleFromEnv } from "@/lib/auth/apple";
import { encryptionKeyFromEnv } from "@/lib/crypto/secret";
import { appleStart } from "@/services/social";

/** GET /auth/apple — send the browser to Apple (404 when the keys are not set). */
export async function GET() {
  const start = appleStart(appleFromEnv(), encryptionKeyFromEnv(), Math.floor(Date.now() / 1000));
  if ("disabled" in start) return new NextResponse(null, { status: 404 });
  return NextResponse.redirect(start.redirect, 302);
}
