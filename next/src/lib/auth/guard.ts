import "server-only";
import { notFound, redirect } from "next/navigation";
import { routePath } from "@/lib/routes";
import { getView, type View } from "@/views/context";

/** The `auth` middleware for a page: returns the view with a non-null user, or sends the visitor to login. */
export async function requireUser(): Promise<View & { user: NonNullable<View["user"]> }> {
  const view = await getView();
  if (!view.user) redirect(routePath("login"));
  return view as View & { user: NonNullable<View["user"]> };
}

/** A resource that is not the visitor's looks missing (the old site answered 403; 404 reveals less). */
export function ownedOrNotFound<T extends { user_id: number | null }>(resource: T | null, userId: number): T {
  if (!resource || resource.user_id !== userId) notFound();
  return resource;
}

/** Route params arrive as strings; anything that is not a plain positive integer is a 404. */
export function idParam(raw: string): number {
  if (!/^[1-9]\d{0,9}$/.test(raw)) notFound();
  return Number(raw);
}
