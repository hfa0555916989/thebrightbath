import { encodeFlash, FLASH_COOKIE } from "@/views/flash";
import { SESSION_COOKIE } from "./session-cookie";
import type { AuthOutcome } from "@/services/auth";

/** Cookies of the sign-in flow. */
export const LOGIN_EMAIL_COOKIE = "bp_login_email";
export const INTENDED_COOKIE = "bp_intended";
export const OAUTH_STATE_COOKIE = "bp_oauth_state";

export interface CookieSpec {
  name: string;
  value: string;
  options: { httpOnly: boolean; sameSite: "lax"; secure: boolean; path: string; expires?: Date; maxAge?: number };
}

const base = (secure: boolean) => ({ httpOnly: true, sameSite: "lax" as const, secure, path: "/" });

/** The cookies an outcome asks for (shared by server actions and route handlers). */
export function outcomeCookies(outcome: AuthOutcome, secure: boolean): CookieSpec[] {
  const out: CookieSpec[] = [];

  if (outcome.session) {
    out.push({ name: SESSION_COOKIE, value: outcome.session.token, options: { ...base(secure), expires: outcome.session.expiresAt } });
    out.push({ name: INTENDED_COOKIE, value: "", options: { ...base(secure), maxAge: 0 } });
  }
  if (outcome.endSession) out.push({ name: SESSION_COOKIE, value: "", options: { ...base(secure), maxAge: 0 } });

  if (typeof outcome.loginEmail === "string") out.push({ name: LOGIN_EMAIL_COOKIE, value: encodeURIComponent(outcome.loginEmail), options: { ...base(secure), maxAge: 600 } });
  if (outcome.loginEmail === null) out.push({ name: LOGIN_EMAIL_COOKIE, value: "", options: { ...base(secure), maxAge: 0 } });

  if (outcome.flash) out.push({ name: FLASH_COOKIE, value: encodeFlash(outcome.flash), options: { ...base(secure), maxAge: 120 } });

  return out;
}
