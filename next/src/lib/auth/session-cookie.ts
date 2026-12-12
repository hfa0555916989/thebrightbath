import { getSessionUser, type UserRow } from "@/db/sessions";
import type { Db } from "@/db";

export const SESSION_COOKIE = "bp_session";

export function cookieValue(header: string | null, name: string): string | undefined {
  for (const part of (header ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/** The signed-in user of a request, or null. */
export const currentUser = (db: Db, request: Request, now?: Date): Promise<UserRow | null> =>
  getSessionUser(db, cookieValue(request.headers.get("cookie"), SESSION_COOKIE), now);
