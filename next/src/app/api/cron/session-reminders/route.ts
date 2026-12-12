import { cronRoute } from "@/lib/cron";
import { sendSessionReminders } from "@/services/reminders";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

/** sessions:send-reminders */
export const GET = cronRoute(() => sendSessionReminders(runtimeContext()));
