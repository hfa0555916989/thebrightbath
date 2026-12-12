/**
 * Flash messages ("with('success', …)", validation errors and old input) travel in a short
 * cookie. `proxy.ts` hands the value to the page being rendered through a request header and
 * deletes the cookie in the same response, so a message is shown exactly once.
 */
export const FLASH_COOKIE = "bp_flash";
export const FLASH_HEADER = "x-bp-flash";
/** Set by proxy.ts: the path of the request being rendered (canonical URLs). */
export const PATH_HEADER = "x-bp-path";

export interface Flash {
  success?: string;
  error?: string;
  status?: string;
  errors?: Record<string, string>;
  old?: Record<string, string>;
  [key: string]: unknown;
}

export const encodeFlash = (flash: Flash): string => encodeURIComponent(JSON.stringify(flash));

export function decodeFlash(raw: string | null | undefined): Flash {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(decodeURIComponent(raw));
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Flash) : {};
  } catch {
    return {};
  }
}

/** Never put input that could be a password in old(): drop those fields before flashing. */
const SECRET_FIELDS = new Set(["password", "password_confirmation", "current_password", "code"]);

export function safeOld(input: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    if (SECRET_FIELDS.has(key) || typeof value !== "string") continue;
    out[key] = value.slice(0, 500);
  }
  return out;
}
