import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIps } from "@/lib/client-ip";
import type { AuthOutcome, Form, Visitor } from "@/services/auth";
import { INTENDED_COOKIE, LOGIN_EMAIL_COOKIE, outcomeCookies } from "./flow";
import { SESSION_COOKIE } from "./session-cookie";

const isProduction = (): boolean => process.env.NODE_ENV === "production";

export function formValues(data: FormData): Form {
  const form: Form = {};
  for (const [key, value] of data.entries()) if (typeof value === "string") form[key] = value;
  return form;
}

/** Who is asking: address, browser, session and the page they were headed for. */
export async function currentVisitor(): Promise<Visitor> {
  const [jar, hdrs] = await Promise.all([cookies(), headers()]);
  return {
    ip: clientIps(hdrs)[0] ?? "unknown",
    userAgent: hdrs.get("user-agent"),
    intended: jar.get(INTENDED_COOKIE)?.value ?? null,
    ...(jar.get(SESSION_COOKIE)?.value && { sessionToken: jar.get(SESSION_COOKIE)!.value }),
  };
}

export async function rememberedLoginEmail(): Promise<string | undefined> {
  const raw = (await cookies()).get(LOGIN_EMAIL_COOKIE)?.value;
  if (!raw) return undefined;
  try {
    return decodeURIComponent(raw);
  } catch {
    return undefined;
  }
}

/** Set the cookies of an outcome and redirect (never returns). */
export async function finish(outcome: AuthOutcome): Promise<never> {
  const jar = await cookies();
  for (const { name, value, options } of outcomeCookies(outcome, isProduction())) jar.set(name, value, options);
  redirect(outcome.redirect);
}

