import { cronRoute } from "@/lib/cron";
import { runMaintenance } from "@/services/maintenance";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

/** Daily housekeeping: expired sessions, login codes, rate-limit counters, old sent emails. */
export const GET = cronRoute(() => runMaintenance(runtimeContext()));
