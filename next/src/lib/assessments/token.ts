import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The old site kept the last result in the PHP session (`assessment_result`). Here the result page is
 * unlocked by a signed cookie holding the attempt id: `<id>.<hmac>`; nobody can open another attempt.
 */
export const RESULT_COOKIE = "bp_assessment_result";
export const RESULT_COOKIE_MAX_AGE = 60 * 60 * 12;

const mac = (key: Buffer, id: number): string => createHmac("sha256", key).update(`assessment-result:${id}`).digest("hex");

export const signResultToken = (key: Buffer, attemptId: number): string => `${attemptId}.${mac(key, attemptId)}`;

/** the attempt id the token was issued for, or null for anything that is not a genuine token */
export function verifyResultToken(key: Buffer, token: string | undefined): number | null {
  const m = /^([1-9]\d{0,9})\.([0-9a-f]{64})$/.exec(token ?? "");
  if (!m) return null;
  const id = Number(m[1]);
  const expected = Buffer.from(mac(key, id));
  const actual = Buffer.from(m[2]!);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? id : null;
}
