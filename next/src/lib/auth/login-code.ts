import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const CODE_LENGTH = 6;
export const CODE_TTL_MINUTES = 10;
export const MAX_ATTEMPTS = 5;

export const generateCode = (): string => String(randomInt(0, 10 ** CODE_LENGTH)).padStart(CODE_LENGTH, "0");

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/** Digits only: people paste "123 456" or "١٢٣٤٥٦" with stray characters. */
export const normalizeCode = (input: string): string => input.replace(/\D/g, "");

/**
 * Keyed hash of the code. A 6-digit code has only a million values, so a plain or even
 * bcrypt hash is brute-forceable from a leaked table; keying it with a server secret is not.
 */
export const hashCode = (email: string, code: string, key: Buffer): string =>
  createHmac("sha256", key).update(`${normalizeEmail(email)}:${normalizeCode(code)}`).digest("hex");

export function codeMatches(email: string, code: string, storedHash: string, key: Buffer): boolean {
  const expected = Buffer.from(storedHash, "hex");
  const actual = Buffer.from(hashCode(email, code, key), "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
