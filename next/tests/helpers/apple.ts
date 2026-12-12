import { createHash, generateKeyPairSync, sign } from "node:crypto";
import type { Jwk } from "@/lib/auth/jwt";

/** A fake "Apple": an RSA key pair that signs ID tokens, plus the matching JWKS. */
export function fakeApple(kid = "apple-key-1") {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwks = { keys: [{ ...publicKey.export({ format: "jwk" }), kid, alg: "RS256", use: "sig" } as Jwk] };

  const idToken = (claims: Record<string, unknown>, header: Record<string, unknown> = {}): string => {
    const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const input = `${b64({ alg: "RS256", kid, ...header })}.${b64(claims)}`;
    return `${input}.${sign("sha256", Buffer.from(input), privateKey).toString("base64url")}`;
  };

  return { jwks, idToken };
}

export const hashNonce = (nonce: string): string => createHash("sha256").update(nonce).digest("hex");

/** A P-256 key in PKCS#8 PEM, like the .p8 Apple hands out. */
export function newP8() {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  return { pem: privateKey.export({ type: "pkcs8", format: "pem" }) as string, publicKey };
}
