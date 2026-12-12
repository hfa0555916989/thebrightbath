/**
 * The admin panel's URL prefix is configurable (ADMIN_PATH), but Next.js routes are files.
 * Pages live under the fixed internal segment `internal-admin`; the proxy maps the real prefix
 * onto it, and hides the internal one so it can't be reached directly.
 */
/** No leading underscore: Next treats `_folders` as private (unroutable). */
export const INTERNAL_ADMIN_SEGMENT = "internal-admin";

export type AdminRouting = { action: "rewrite"; to: string } | { action: "not_found" } | null;

export function resolveAdminPath(pathname: string, adminPath: string): AdminRouting {
  const internal = `/${INTERNAL_ADMIN_SEGMENT}`;
  if (pathname === internal || pathname.startsWith(`${internal}/`)) return { action: "not_found" };

  const prefix = `/${adminPath}`;
  if (pathname === prefix) return { action: "rewrite", to: internal };
  if (pathname.startsWith(`${prefix}/`)) return { action: "rewrite", to: internal + pathname.slice(prefix.length) };

  return null;
}
