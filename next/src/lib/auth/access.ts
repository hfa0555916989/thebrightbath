import { routePath } from "@/lib/routes";

export type Role = "admin" | "counselor" | "client";

/** Where each role lands after signing in (AccountLogin::homeFor). */
export function homeFor(role: Role): string {
  switch (role) {
    case "admin":
      return routePath("admin.dashboard");
    case "counselor":
      return routePath("consultant.dashboard");
    default:
      return routePath("client.dashboard");
  }
}

/** The admin panel is for admins only; consultants have their own area (User::canAccessAdmin). */
export const canAccessAdmin = (user: { role: Role } | null): boolean => user?.role === "admin";

export const canAccessConsultantArea = (user: { role: Role } | null): boolean => user?.role === "counselor" || user?.role === "admin";

/**
 * Only same-site relative paths may be used as a post-login destination ("intended" URL):
 * anything else (absolute URLs, "//host", backslashes) would be an open redirect.
 */
export function safeRedirect(target: string | null | undefined, fallback: string): string {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.includes("\\") || /[\u0000-\u001f]/.test(target)) {
    return fallback;
  }
  return target;
}
