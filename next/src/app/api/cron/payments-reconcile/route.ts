import { cronRoute } from "@/lib/cron";
import { reconcilePending } from "@/services/payments";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

/** payments:reconcile — ask the bank about payments still pending after 15 minutes. */
export const GET = cronRoute(async () => ({ resolved: await reconcilePending(runtimeContext()) }));
