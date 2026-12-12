import { createHash, createPrivateKey, createPublicKey, randomBytes } from "node:crypto";
import { decryptSecret, encryptSecret } from "@/lib/crypto/secret";
import { signES256, verifyRS256, type Claims, type Jwk } from "./jwt";
import type { FetchLike } from "./turnstile";

const STATE_TTL_SECONDS = 600;
const ISSUER = "https://appleid.apple.com";

export interface AppleConfig {
  /** The Services ID */
  clientId?: string | undefined;
  teamId?: string | undefined;
  keyId?: string | undefined;
  /** Contents of the .p8 file; literal "\n" sequences are accepted (single-line env var) */
  privateKey?: string | undefined;
}

export const appleFromEnv = (): AppleConfig => ({
  clientId: process.env.APPLE_CLIENT_ID,
  teamId: process.env.APPLE_TEAM_ID,
  keyId: process.env.APPLE_KEY_ID,
  privateKey: process.env.APPLE_PRIVATE_KEY,
});

export interface Logger {
  warn(message: string, context?: Record<string, unknown>): void;
}
const consoleLogger: Logger = { warn: (message, context) => console.warn(message, context ?? "") };

export const normalizePrivateKey = (key: string | undefined): string => (key ?? "").replaceAll("\\n", "\n").trim();

export const appleEnabled = (c: AppleConfig): boolean =>
  Boolean(c.clientId) && Boolean(c.teamId) && Boolean(c.keyId) && normalizePrivateKey(c.privateKey) !== "";

/** Short fingerprint of the key's public half, so logs can tell which .p8 is deployed without exposing it. */
export function keyFingerprint(config: AppleConfig): string | null {
  try {
    const pub = createPublicKey(createPrivateKey(normalizePrivateKey(config.privateKey))).export({ type: "spki", format: "pem" });
    return createHash("sha256").update(pub).digest("hex").slice(0, 12);
  } catch {
    return null;
  }
}

/**
 * Where to send the browser. `state` is an encrypted, time-stamped blob holding the raw
 * nonce (no cookie needed: Apple posts back cross-site); Apple gets only the nonce's hash.
 */
export function appleAuthorizeUrl(config: AppleConfig, redirectUri: string, secretKey: Buffer, nowSeconds: number): string {
  const nonce = randomBytes(20).toString("hex");
  const state = encryptSecret(JSON.stringify({ n: nonce, t: nowSeconds }), secretKey);

  return (
    "https://appleid.apple.com/auth/authorize?" +
    new URLSearchParams({
      response_type: "code",
      response_mode: "form_post",
      client_id: config.clientId!,
      redirect_uri: redirectUri,
      scope: "name email",
      state,
      nonce: createHash("sha256").update(nonce).digest("hex"),
    })
  );
}

/** The raw nonce inside a valid, fresh state; null for forged, tampered or old states. */
export function nonceFromState(state: string, secretKey: Buffer, nowSeconds: number): string | null {
  try {
    const data = JSON.parse(decryptSecret(state, secretKey)) as { n?: string; t?: number };
    return typeof data.n === "string" && typeof data.t === "number" && nowSeconds - data.t <= STATE_TTL_SECONDS ? data.n : null;
  } catch {
    return null;
  }
}

export function clientSecret(config: AppleConfig, nowSeconds: number): string {
  return signES256(
    { iss: config.teamId, iat: nowSeconds, exp: nowSeconds + 300, aud: ISSUER, sub: config.clientId },
    normalizePrivateKey(config.privateKey),
    config.keyId!,
  );
}

/** Verify Apple's ID token: signature, issuer, audience (our Services ID), subject and nonce. */
export function verifyAppleIdToken(
  idToken: string,
  audience: string,
  nonce: string,
  jwks: { keys: Jwk[] },
  nowSeconds: number,
  log: Logger = consoleLogger,
): Claims | null {
  const reject = (reason: string): null => {
    log.warn("Apple sign-in: ID token rejected", { reason });
    return null;
  };

  if (!idToken || !audience) return null;

  const result = verifyRS256(idToken, jwks, nowSeconds);
  if (!result.ok) return reject(result.reason);

  const claims = result.claims;
  const aud = ([] as unknown[]).concat(claims.aud ?? []);
  if (claims.iss !== ISSUER) return reject("issuer");
  if (!aud.includes(audience)) return reject("audience");
  if (!claims.sub) return reject("subject");
  if (createHash("sha256").update(nonce).digest("hex") !== String(claims.nonce ?? "")) return reject("nonce");

  return claims;
}

export const appleEmailVerified = (claims: Claims): boolean =>
  Boolean(claims.email) && (claims.email_verified === true || claims.email_verified === "true");

export async function fetchAppleKeys(fetchFn: FetchLike = fetch): Promise<{ keys: Jwk[] }> {
  const response = await fetchFn("https://appleid.apple.com/auth/keys", { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Apple keys: HTTP ${response.status}`);
  return (await response.json()) as { keys: Jwk[] };
}

/**
 * Exchange the authorization code for Apple's ID token and verify it.
 * Failures are logged with the reason (and which key was used) and return null.
 */
export async function appleClaims(
  config: AppleConfig,
  code: string,
  nonce: string,
  redirectUri: string,
  nowSeconds: number,
  deps: { fetch?: FetchLike; keys?: () => Promise<{ keys: Jwk[] }>; log?: Logger } = {},
): Promise<Claims | null> {
  const fetchFn = deps.fetch ?? fetch;
  const log = deps.log ?? consoleLogger;
  const clientId = config.clientId ?? "";

  let secret: string;
  try {
    secret = clientSecret(config, nowSeconds);
  } catch (error) {
    log.warn("Apple sign-in: could not sign the client secret (malformed private key?)", {
      error: error instanceof Error ? error.message : String(error),
      key_fingerprint: keyFingerprint(config),
    });
    return null;
  }

  let response: Response;
  try {
    response = await fetchFn("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: secret,
      }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    log.warn("Apple sign-in: token request failed", { error: error instanceof Error ? error.message : String(error) });
    return null;
  }

  const body = (await response.json().catch(() => ({}))) as { id_token?: string; error?: string };
  if (!response.ok || !body.id_token) {
    log.warn("Apple sign-in: token exchange refused", {
      status: response.status,
      error: body.error,
      client_id: clientId,
      team_id: config.teamId,
      key_id: config.keyId,
      key_fingerprint: keyFingerprint(config),
    });
    return null;
  }

  try {
    const jwks = await (deps.keys ?? (() => fetchAppleKeys(fetchFn)))();
    return verifyAppleIdToken(body.id_token, clientId, nonce, jwks, nowSeconds, log);
  } catch (error) {
    log.warn("Apple sign-in: could not load Apple's public keys", { error: error instanceof Error ? error.message : String(error) });
    return null;
  }
}
