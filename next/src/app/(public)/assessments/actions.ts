"use server";

import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { clientIps } from "@/lib/client-ip";
import { currentUser, SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { RESULT_COOKIE, RESULT_COOKIE_MAX_AGE, signResultToken } from "@/lib/assessments/token";
import { routePath } from "@/lib/routes";
import { nowOf } from "@/services/context";
import { submitAssessment } from "@/services/assessments";
import { runtimeContext } from "@/services/runtime";

/** `answers[<key>]` fields, in posting order */
function answersOf(data: FormData): [string, string][] {
  const out: [string, string][] = [];
  let next = 0;
  for (const [name, value] of data.entries()) {
    if (typeof value !== "string") continue;
    const m = /^answers\[([^\]]*)\]$/.exec(name);
    if (!m) continue;
    out.push([m[1] === "" ? String(next++) : m[1]!, value]);
    if (m[1] !== "" && /^\d+$/.test(m[1]!)) next = Math.max(next, Number(m[1]) + 1);
  }
  return out;
}

/** POST /assessments/{slug}: the form posts to its own page URL (a Server Action). */
export async function submitAssessmentAction(slug: string, data: FormData): Promise<void> {
  const ctx = runtimeContext();
  const [jar, hdrs] = await Promise.all([cookies(), headers()]);
  const user = await currentUser(ctx.db, new Request("http://internal/", { headers: { cookie: jar.toString() } }), nowOf(ctx));
  if (!user) redirect(routePath("login"));
  const text = (key: string) => (typeof data.get(key) === "string" ? (data.get(key) as string) : undefined);
  const id = await submitAssessment(ctx, {
    slug,
    answers: answersOf(data),
    guest_name: text("guest_name"),
    guest_email: text("guest_email"),
    guest_phone: text("guest_phone"),
    userId: user.id,
    ip: clientIps(hdrs)[0] ?? null,
    userAgent: hdrs.get("user-agent"),
  });
  if (id === null) notFound();
  jar.set(RESULT_COOKIE, signResultToken(ctx.key, id), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: RESULT_COOKIE_MAX_AGE });
  redirect(routePath("assessments.result", { slug }));
}
