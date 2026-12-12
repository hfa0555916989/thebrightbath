import { timingSafeEqual } from "node:crypto";
import type { FetchLike } from "./turnstile";

export interface GoogleConfig {
  clientId?: string | undefined;
  clientSecret?: string | undefined;
}

export const googleFromEnv = (): GoogleConfig => ({
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
});

export const googleEnabled = (c: GoogleConfig): boolean => Boolean(c.clientId) && Boolean(c.clientSecret);

export function googleAuthorizeUrl(config: GoogleConfig, redirectUri: string, state: string): string {
  return (
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: config.clientId!,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid profile email",
      state,
    })
  );
}

/** The OAuth `state` we put in a cookie must come back unchanged (CSRF protection). */
export function stateMatches(cookieState: string | undefined, returnedState: string | null | undefined): boolean {
  if (!cookieState || !returnedState) return false;
  const a = Buffer.from(cookieState);
  const b = Buffer.from(returnedState);
  return a.length === b.length && timingSafeEqual(a, b);
}

export interface GoogleProfile {
  id: string;
  email: string;
  name: string | null;
  emailVerified: boolean;
}

/** Exchange the authorization code and read the profile. Returns null on any failure. */
export async function fetchGoogleProfile(
  config: GoogleConfig,
  code: string,
  redirectUri: string,
  fetchFn: FetchLike = fetch,
): Promise<GoogleProfile | null> {
  try {
    const token = await fetchFn("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: config.clientId!,
        client_secret: config.clientSecret!,
        redirect_uri: redirectUri,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const accessToken = ((await token.json()) as { access_token?: string }).access_token;
    if (!token.ok || !accessToken) return null;

    const response = await fetchFn("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) return null;

    const info = (await response.json()) as { sub?: string; email?: string; email_verified?: boolean | string; name?: string };
    if (!info.sub) return null;

    return {
      id: String(info.sub),
      email: info.email ?? "",
      name: info.name || null,
      emailVerified: Boolean(info.email) && info.email!.includes("@") && (info.email_verified === true || info.email_verified === "true"),
    };
  } catch {
    return null;
  }
}
