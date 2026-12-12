/** Cloudflare Turnstile. Off unless both keys are set (App\Rules\Turnstile). */
export interface TurnstileConfig {
  siteKey?: string | undefined;
  secretKey?: string | undefined;
}

export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

export const turnstileFromEnv = (): TurnstileConfig => ({
  siteKey: process.env.TURNSTILE_SITE_KEY,
  secretKey: process.env.TURNSTILE_SECRET_KEY,
});

export const turnstileEnabled = (config: TurnstileConfig): boolean => Boolean(config.siteKey) && Boolean(config.secretKey);

export const TURNSTILE_MESSAGES = {
  missing: "يرجى إكمال التحقق من أنك لست روبوت.",
  failed: "فشل التحقق من أنك لست روبوت، يرجى المحاولة مرة أخرى.",
} as const;

export type TurnstileResult = { ok: true } | { ok: false; message: string };

/**
 * Fails closed: a missing token, a rejected token, or Cloudflare being unreachable all
 * refuse the request, so an outage can't be used to skip the check.
 */
export async function verifyTurnstile(
  token: unknown,
  remoteIp: string | null,
  config: TurnstileConfig,
  fetchFn: FetchLike = fetch,
): Promise<TurnstileResult> {
  if (!turnstileEnabled(config)) return { ok: true };
  if (typeof token !== "string" || token === "") return { ok: false, message: TURNSTILE_MESSAGES.missing };

  try {
    const response = await fetchFn("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: config.secretKey!, response: token, ...(remoteIp && { remoteip: remoteIp }) }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await response.json()) as { success?: boolean };
    return body.success === true ? { ok: true } : { ok: false, message: TURNSTILE_MESSAGES.failed };
  } catch {
    return { ok: false, message: TURNSTILE_MESSAGES.failed };
  }
}
