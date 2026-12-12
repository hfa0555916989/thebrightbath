import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getDb } from "@/db";
import { getSessionUser, type UserRow } from "@/db/sessions";
import { siteSettings } from "@/db/schema";
import { routePath } from "@/lib/routes";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { cssObject, numberFormat, siteImageOf, storageAsset } from "./helpers";
import { decodeFlash, FLASH_HEADER, type Flash } from "./flash";

/** `role` is a plain string: the old templates compare it with literals (incl. "consultant", see PROGRESS). */
/** Only a referer on this site is used as a "back" link (never an arbitrary URL). */
export function sameSiteReferer(referer: string | null | undefined, appUrl = process.env.APP_URL ?? ""): string {
  if (!referer || !appUrl) return "/";
  try {
    const target = new URL(referer);
    const site = new URL(appUrl);
    return target.origin === site.origin ? target.pathname + target.search : "/";
  } catch {
    return "/";
  }
}

export type ViewUser = (Pick<UserRow, "id" | "name" | "email"> & { role: string; has_book_access?: boolean }) | null;

/**
 * Everything a page template needs, with the names the Blade views used (route, setting,
 * site_image, old, errors…), so converted templates read like the originals.
 */
export interface View {
  route: typeof routePath;
  setting: (key: string, fallback?: string) => string;
  site_image: (key: string, fallback: string) => string;
  storageAsset: typeof storageAsset;
  numberFormat: typeof numberFormat;
  cssObject: typeof cssObject;
  user: ViewUser;
  flash: Flash;
  old: (key: string, fallback?: string) => string;
  /** Validation errors by field, like Laravel's MessageBag: `errors.email?.[0]`, `Object.keys(errors).length`. */
  errors: Record<string, string[]>;
  settings: Record<string, string>;
  /** url()->previous(): the referring page when it is on this site, else "/". */
  previousUrl: string;
}

export function buildView(settings: Record<string, string>, user: ViewUser, flash: Flash, previousUrl = "/"): View {
  const errs = flash.errors ?? {};
  return {
    route: routePath,
    setting: (key, fallback = "") => {
      const value = settings[key];
      return value === undefined || value === "" ? fallback : value;
    },
    site_image: (key, fallback) => siteImageOf(settings, key, fallback),
    storageAsset,
    numberFormat,
    cssObject,
    user,
    flash,
    old: (key, fallback = "") => flash.old?.[key] ?? fallback,
    errors: Object.fromEntries(Object.entries(errs).map(([field, message]) => [field, [message]])),
    settings,
    previousUrl,
  };
}

/** Per-request: settings + signed-in user + flash. Memoised so layout and page share one lookup. */
export const getView = cache(async (): Promise<View> => {
  const db = getDb();
  const [rows, jar, hdrs] = await Promise.all([
    db.select({ key: siteSettings.key, value: siteSettings.value }).from(siteSettings).catch(() => []),
    cookies(),
    headers(),
  ]);

  const settings: Record<string, string> = {};
  for (const row of rows) if (row.value !== null) settings[row.key] = row.value;

  const row = await getSessionUser(db, jar.get(SESSION_COOKIE)?.value).catch(() => null);
  const user: ViewUser = row ? { id: row.id, name: row.name, email: row.email, role: row.role, has_book_access: row.hasBookAccess } : null;

  return buildView(settings, user, decodeFlash(hdrs.get(FLASH_HEADER)), sameSiteReferer(hdrs.get("referer")));
});
