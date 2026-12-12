import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Application-level encryption for secrets kept in the database (gateway password and
 * resource key). Laravel used APP_KEY via the 'encrypted' cast; here it is AES-256-GCM
 * with APP_ENCRYPTION_KEY (32 random bytes, base64).
 *
 * Format: "v1:<iv>:<tag>:<ciphertext>", each part base64.
 */
const VERSION = "v1";

export function parseKey(base64Key: string | undefined): Buffer {
  const key = Buffer.from(base64Key ?? "", "base64");
  if (key.length !== 32) {
    throw new Error("APP_ENCRYPTION_KEY must be 32 bytes encoded as base64 (openssl rand -base64 32)");
  }
  return key;
}

export const encryptionKeyFromEnv = (): Buffer => parseKey(process.env.APP_ENCRYPTION_KEY);

export function encryptSecret(plain: string, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);

  return [VERSION, iv.toString("base64"), cipher.getAuthTag().toString("base64"), data.toString("base64")].join(":");
}

/** Throws on a wrong key or tampered value: callers must not treat a broken secret as empty. */
export function decryptSecret(blob: string, key: Buffer): string {
  const [version, iv, tag, data] = blob.split(":");
  if (version !== VERSION || !iv || !tag || data === undefined) {
    throw new Error("Unsupported secret format");
  }

  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));

  return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8");
}
