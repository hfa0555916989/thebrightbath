import { cronRoute } from "@/lib/cron";
import { mailConfigFromEnv } from "@/lib/email/resend";
import { deliverPending } from "@/services/mail";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

/** Retries emails that could not be delivered the first time (the old queue worker). */
export const GET = cronRoute(() => deliverPending(runtimeContext(), mailConfigFromEnv()));
