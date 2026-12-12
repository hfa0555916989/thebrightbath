import { randomBytes } from "node:crypto";
import { resolveAppleUser, resolveGoogleUser } from "@/db/accounts";
import { createSession, type UserRow } from "@/db/sessions";
import { homeFor, safeRedirect, type Role } from "@/lib/auth/access";
import { appleAuthorizeUrl, appleClaims, appleEnabled, nonceFromState, type AppleConfig, type Logger } from "@/lib/auth/apple";
import { fetchGoogleProfile, googleAuthorizeUrl, googleEnabled, stateMatches, type GoogleConfig } from "@/lib/auth/google";
import type { Jwk } from "@/lib/auth/jwt";
import { route, routePath } from "@/lib/routes";
import { nowOf, type Ctx } from "./context";
import type { AuthOutcome, Visitor } from "./auth";

/** "Continue with Google / Apple" (SocialLoginController). A disabled provider answers 404. */
export type Redirect = { redirect: string };
export type Disabled = { disabled: true };

const toLogin = (error: string): AuthOutcome => ({ redirect: routePath("login"), flash: { error } });

async function signIn(ctx: Ctx, user: UserRow, visitor: Visitor): Promise<AuthOutcome> {
  // Social sign-in always remembers the browser, like Auth::login($user, remember: true).
  const session = await createSession(ctx.db, { userId: user.id, ip: visitor.ip, userAgent: visitor.userAgent, remember: true }, nowOf(ctx));
  return { redirect: safeRedirect(visitor.intended, homeFor(user.role as Role)), session };
}

export function googleStart(config: GoogleConfig): (Redirect & { state: string }) | Disabled {
  if (!googleEnabled(config)) return { disabled: true };
  const state = randomBytes(24).toString("base64url");
  return { redirect: googleAuthorizeUrl(config, route("login.google.callback"), state), state };
}

export async function googleCallback(
  ctx: Ctx,
  config: GoogleConfig,
  query: { code?: string | null; state?: string | null; error?: string | null },
  cookieState: string | undefined,
  visitor: Visitor,
): Promise<AuthOutcome | Disabled> {
  if (!googleEnabled(config)) return { disabled: true };

  const cancelled = "تم إلغاء الدخول بحساب Google أو تعذر إكماله. حاول مرة أخرى.";
  if (query.error || !query.code || !stateMatches(cookieState, query.state)) return toLogin(cancelled);

  const profile = await fetchGoogleProfile(config, query.code, route("login.google.callback"), ctx.fetch);
  if (!profile) return toLogin(cancelled);
  if (!profile.emailVerified) return toLogin("حساب Google هذا لا يحتوي على بريد إلكتروني موثّق.");

  return signIn(ctx, await resolveGoogleUser(ctx.db, profile, nowOf(ctx)), visitor);
}

export function appleStart(config: AppleConfig, key: Buffer, nowSeconds: number): Redirect | Disabled {
  if (!appleEnabled(config)) return { disabled: true };
  return { redirect: appleAuthorizeUrl(config, route("login.apple.callback"), key, nowSeconds) };
}

/** Apple posts back cross-site (form_post), so the state itself is the proof, not a cookie. */
export async function appleCallback(
  ctx: Ctx,
  config: AppleConfig,
  form: Record<string, string | undefined>,
  visitor: Visitor,
  deps: { keys?: () => Promise<{ keys: Jwk[] }>; log?: Logger } = {},
): Promise<AuthOutcome | Disabled> {
  if (!appleEnabled(config)) return { disabled: true };

  const now = nowOf(ctx);
  const seconds = Math.floor(now.getTime() / 1000);
  const nonce = nonceFromState(form.state ?? "", ctx.key, seconds);
  if (nonce === null || !form.code || form.error) return toLogin("تم إلغاء الدخول بحساب Apple أو تعذر إكماله. حاول مرة أخرى.");

  const claims = await appleClaims(config, form.code, nonce, route("login.apple.callback"), seconds, { ...(ctx.fetch && { fetch: ctx.fetch }), ...deps });
  if (!claims) return toLogin("تعذر التحقق من الدخول بحساب Apple. حاول مرة أخرى.");

  let name: string | null = null;
  try {
    const profile = JSON.parse(form.user ?? "") as { name?: { firstName?: string; lastName?: string } };
    name = `${profile.name?.firstName ?? ""} ${profile.name?.lastName ?? ""}`.trim() || null;
  } catch {
    /* Apple sends the name only the first time */
  }

  const user = await resolveAppleUser(ctx.db, claims, name, now);
  if (!user) return toLogin("لم يشارك Apple بريدًا إلكترونيًا موثّقًا. جرّب الدخول برمز البريد.");

  return signIn(ctx, user, visitor);
}
