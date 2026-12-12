import { createHash, randomBytes } from "node:crypto";

/** A URL-safe random secret (session cookie value, email verification and reset links). */
export const newToken = (bytes = 32): string => randomBytes(bytes).toString("base64url");

/** What the database stores instead of the token itself. */
export const sha256 = (value: string): string => createHash("sha256").update(value).digest("hex");
