import { cronAuthorized } from "@/lib/cron";
import { reconcilePending } from "@/services/payments";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

/** Vercel Cron (payments:reconcile): every 10 minutes, see vercel.json. */
export async function GET(request: Request) {
  if (!cronAuthorized(request)) return new Response("Unauthorized", { status: 401 });
  return Response.json({ resolved: await reconcilePending(runtimeContext()) });
}
