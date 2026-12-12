import { timingSafeEqual } from "node:crypto";

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. Without a secret nothing is allowed. */
export function cronAuthorized(request: Request, secret = process.env.CRON_SECRET): boolean {
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** A cron route: 401 without the secret, otherwise the job's result as JSON. */
export const cronRoute =
  (job: () => Promise<unknown>) =>
  async (request: Request): Promise<Response> =>
    cronAuthorized(request) ? Response.json(await job()) : new Response("Unauthorized", { status: 401 });
