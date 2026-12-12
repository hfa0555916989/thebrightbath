/**
 * URL generation, the equivalent of Laravel's route(): URLs come from route *names*, so
 * pages and emails never hold hand-written links (project rule), and every URL is exactly
 * the one the old site had. The table is generated from Laravel's route files.
 */
import { routeManifest } from "./route-manifest";

type Manifest = (typeof routeManifest)[number];

export type RouteName = Extract<Manifest, { name: string }>["name"];

type UriOf<N extends RouteName> = Extract<Manifest, { name: N }>["uri"];

/** "/a/{x}/b/{y}" → "x" | "y" */
type ParamNames<U extends string> = U extends `${string}{${infer P}}${infer Rest}` ? (P extends "ADMIN_PATH" ? never : P) | ParamNames<Rest> : never;

/** A number/string, or a model-like object with an id (Laravel passes models and uses their key). */
export type ParamValue = string | number | { id: string | number };

type Params<N extends RouteName> = [ParamNames<UriOf<N>>] extends [never]
  ? Record<string, string | number | boolean | null | undefined> | undefined
  : Record<ParamNames<UriOf<N>>, ParamValue> & Record<string, string | number | boolean | null | undefined | { id: string | number }>;

const byName = new Map<string, Manifest>(routeManifest.flatMap((r) => (r.name ? [[r.name, r] as [string, Manifest]] : [])));

export const adminPath = (): string => (process.env.ADMIN_PATH ?? "control-panel").replace(/^\/+|\/+$/g, "");

const scalar = (value: ParamValue): string => encodeURIComponent(String(typeof value === "object" ? value.id : value));

/**
 * Relative URL for a named route. Parameters fill `{placeholders}`; anything left over
 * becomes the query string, as in Laravel. A missing parameter throws.
 */
export function routePath<N extends RouteName>(name: N, ...args: [params?: Params<N>]): string {
  const definition = byName.get(name);
  if (!definition) throw new Error(`Route [${name}] not defined.`);

  const params: Record<string, unknown> = { ...(args[0] ?? {}) };
  const used = new Set<string>();

  const path = definition.uri.replace(/\{(\w+)\}/g, (_match, key: string) => {
    if (key === "ADMIN_PATH") return adminPath();
    const value = params[key];
    if (value === undefined || value === null || value === "") {
      throw new Error(`Missing required parameter [${key}] for route [${name}].`);
    }
    used.add(key);
    return scalar(value as ParamValue);
  });

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (used.has(key) || value === undefined || value === null) continue;
    query.append(key, String(typeof value === "object" ? (value as { id: string | number }).id : value));
  }
  const qs = query.toString();

  return qs ? `${path}?${qs}` : path;
}

export const appUrl = (): string => (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/** Absolute URL (APP_URL + path): what emails and calendar files need, like Laravel's route(). */
export function route<N extends RouteName>(name: N, ...args: [params?: Params<N>]): string {
  return appUrl() + routePath(name, ...args);
}

export const routeExists = (name: string): boolean => byName.has(name);

/** Methods a named route answers to (e.g. to build forms or check a handler). */
export const routeMethods = (name: RouteName): readonly string[] => byName.get(name)!.methods;
