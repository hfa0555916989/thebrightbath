import { createCipheriv, createDecipheriv } from "node:crypto";

/** Fixed IV mandated by the gateway (ARB guide: "Sample Encryption and Decryption Code"). */
const IV = Buffer.from("PGKEYENCDECIVSPC", "ascii");

/**
 * PHP's urlencode(): everything except [A-Za-z0-9-_.] is percent-encoded and a
 * space becomes "+". encodeURIComponent differs (it keeps !'()*~ and uses %20).
 */
export function phpUrlEncode(text: string): string {
  return encodeURIComponent(text)
    .replace(/[!'()*~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, "+");
}

/** PHP's urldecode(); null when the text is not valid percent-encoded UTF-8. */
export function phpUrlDecode(text: string): string | null {
  try {
    return decodeURIComponent(text.replace(/\+/g, " "));
  } catch {
    return null;
  }
}

/**
 * PHP's openssl_encrypt() silently zero-pads a short key and truncates a long one
 * to the cipher's key length. The stored resource keys may rely on that.
 */
function aesKey(resourceKey: string): Buffer {
  const key = Buffer.alloc(32);
  Buffer.from(resourceKey, "utf8").copy(key, 0, 0, 32);
  return key;
}

/** URL-encode → AES-256-CBC → upper-case hex (guide: "Encryption"). */
export function encrypt(plain: string, resourceKey: string): string {
  const cipher = createCipheriv("aes-256-cbc", aesKey(resourceKey), IV);
  const raw = Buffer.concat([cipher.update(phpUrlEncode(plain), "utf8"), cipher.final()]);
  return raw.toString("hex").toUpperCase();
}

/** Reverse of {@link encrypt}; null for anything that is not a valid payload under this key. */
export function decrypt(hex: string, resourceKey: string): string | null {
  const value = hex.trim();
  if (value === "" || value.length % 32 !== 0 || !/^[0-9a-fA-F]+$/.test(value)) {
    return null;
  }

  try {
    const decipher = createDecipheriv("aes-256-cbc", aesKey(resourceKey), IV);
    const raw = Buffer.concat([decipher.update(Buffer.from(value, "hex")), decipher.final()]);
    return phpUrlDecode(raw.toString("utf8"));
  } catch {
    // Wrong key or tampered data: bad padding.
    return null;
  }
}

export type GatewayFields = Record<string, unknown>;

/**
 * The gateway wraps payloads in a one-element list and is inconsistent about key
 * casing (paymentId / paymentid, errorText / ErrorText): flatten and lower-case.
 */
export function normalize(payload: unknown): GatewayFields {
  let object: unknown = payload;
  if (Array.isArray(payload)) {
    object = payload[0];
  }
  if (typeof object !== "object" || object === null || Array.isArray(object)) {
    return {};
  }

  return Object.fromEntries(Object.entries(object).map(([key, value]) => [key.toLowerCase(), value]));
}

/** Decrypted trandata as a flat lower-case-key object, or null. */
export function decryptTrandata(trandata: string, resourceKey: string): GatewayFields | null {
  const text = decrypt(trandata, resourceKey);
  if (text === null) return null;

  try {
    const decoded: unknown = JSON.parse(text);
    return typeof decoded === "object" && decoded !== null ? normalize(decoded) : null;
  } catch {
    return null;
  }
}
