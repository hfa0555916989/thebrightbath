import { createPublicKey, sign, verify, type JsonWebKey } from "node:crypto";

const b64url = (input: Buffer | string): string => Buffer.from(input).toString("base64url");
const fromB64url = (input: string): Buffer => Buffer.from(input, "base64url");

export interface Jwk extends JsonWebKey {
  kid?: string;
  alg?: string;
}

export type Claims = Record<string, unknown>;

/** ES256 JWT, as Apple requires for the "client secret". `privateKeyPem` is the .p8 contents. */
export function signES256(claims: Claims, privateKeyPem: string, keyId: string): string {
  const signingInput = `${b64url(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }))}.${b64url(JSON.stringify(claims))}`;
  const signature = sign("sha256", Buffer.from(signingInput), { key: privateKeyPem, dsaEncoding: "ieee-p1363" });
  return `${signingInput}.${b64url(signature)}`;
}

export function decodeJwt(token: string): { header: Claims; claims: Claims } | null {
  const [header, payload] = token.split(".");
  if (!header || !payload) return null;
  try {
    return { header: JSON.parse(fromB64url(header).toString()), claims: JSON.parse(fromB64url(payload).toString()) };
  } catch {
    return null;
  }
}

export type JwtFailure = "malformed" | "algorithm" | "key" | "signature" | "expired" | "not_yet_valid";

export type JwtResult = { ok: true; claims: Claims } | { ok: false; reason: JwtFailure };

/**
 * Verify an RS256 JWT against a JWKS (Apple's public keys): signature first, then
 * exp/nbf with a small clock leeway. Issuer/audience/nonce are the caller's business.
 */
export function verifyRS256(token: string, jwks: { keys: Jwk[] }, nowSeconds: number, leewaySeconds = 60): JwtResult {
  const parts = token.split(".");
  const decoded = decodeJwt(token);
  if (parts.length !== 3 || !decoded) return { ok: false, reason: "malformed" };
  if (decoded.header.alg !== "RS256") return { ok: false, reason: "algorithm" };

  const jwk = jwks.keys.find((key) => key.kid === decoded.header.kid);
  if (!jwk) return { ok: false, reason: "key" };

  let valid = false;
  try {
    valid = verify("sha256", Buffer.from(`${parts[0]}.${parts[1]}`), createPublicKey({ key: jwk, format: "jwk" }), fromB64url(parts[2]!));
  } catch {
    return { ok: false, reason: "key" };
  }
  if (!valid) return { ok: false, reason: "signature" };

  const { exp, nbf } = decoded.claims;
  if (typeof exp === "number" && nowSeconds - leewaySeconds >= exp) return { ok: false, reason: "expired" };
  if (typeof nbf === "number" && nowSeconds + leewaySeconds < nbf) return { ok: false, reason: "not_yet_valid" };

  return { ok: true, claims: decoded.claims };
}
