import type { ExtractedRoute } from "./laravel-routes.mjs";

/** The route table read from the Laravel route files next to this app (../routes). */
export function laravelRoutes(): ExtractedRoute[];
