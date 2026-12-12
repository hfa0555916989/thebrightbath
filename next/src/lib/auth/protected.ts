import { routeManifest } from "@/lib/route-manifest";

/**
 * Which GET pages sit behind Laravel's `auth` middleware (taken from the route manifest).
 * proxy.ts uses this to send a visitor without a session cookie to the login page and to
 * remember where they were going (`bp_intended`); the pages still check the session itself.
 */
const compile = (uri: string, adminPath: string): RegExp =>
  new RegExp("^" + uri.replace("{ADMIN_PATH}", adminPath).replace(/[.+*?^$()|[\]\\]/g, "\\$&").replace(/\{[^}]+\}/g, "[^/]+").replace(/\\\{ADMIN_PATH\\\}/g, adminPath) + "/?$");

export function requiresAuth(pathname: string, adminPath: string): boolean {
  return routeManifest.some(
    (route) => (route.methods as readonly string[]).includes("GET") && (route.middleware as readonly string[]).includes("auth") && compile(route.uri, adminPath).test(pathname),
  );
}
