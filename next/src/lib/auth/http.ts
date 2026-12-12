import { NextResponse } from "next/server";
import { clientIps } from "@/lib/client-ip";
import { sameSiteReferer } from "@/views/context";
import type { AuthOutcome, Form, Visitor } from "@/services/auth";
import { INTENDED_COOKIE, outcomeCookies } from "./flow";
import { cookieValue, SESSION_COOKIE } from "./session-cookie";

/** Browsers send Origin on form posts: a different site must not be able to post for the visitor. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? new URL(request.url).host);
  } catch {
    return false;
  }
}

export const forbidden = (): NextResponse => new NextResponse("Forbidden", { status: 403 });

export function visitorOf(request: Request): Visitor {
  const cookie = request.headers.get("cookie");
  const session = cookieValue(cookie, SESSION_COOKIE);
  return {
    ip: clientIps(request.headers)[0] ?? "unknown",
    userAgent: request.headers.get("user-agent"),
    intended: cookieValue(cookie, INTENDED_COOKIE) ?? null,
    ...(session && { sessionToken: session }),
  };
}

export async function formOf(request: Request): Promise<Form> {
  const form: Form = {};
  try {
    for (const [key, value] of (await request.formData()).entries()) if (typeof value === "string") form[key] = value;
  } catch {
    /* not a form post: empty */
  }
  return form;
}

/** Where "back" is: the referring page when it is on this site. */
export const backOf = (request: Request, fallback: string): string => {
  const referer = sameSiteReferer(request.headers.get("referer"), new URL(request.url).origin);
  return referer === "/" ? fallback : referer;
};

/** 303 redirect (so the browser follows with GET) carrying the outcome's cookies. */
export function respond(request: Request, outcome: AuthOutcome): NextResponse {
  const response = NextResponse.redirect(new URL(outcome.redirect, request.url), 303);
  for (const { name, value, options } of outcomeCookies(outcome, process.env.NODE_ENV === "production")) response.cookies.set(name, value, options);
  return response;
}
