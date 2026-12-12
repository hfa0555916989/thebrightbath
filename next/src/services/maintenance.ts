import { deleteOldLoginCodes } from "@/db/loginCodes";
import { deleteOldSentEmails } from "@/db/outbox";
import { deleteExpiredRateLimits } from "@/db/rateLimit";
import { deleteExpiredSessions } from "@/db/sessions";
import { nowOf, type Ctx } from "./context";

/** Daily housekeeping (Laravel did this through its cache/session/queue drivers). */
export async function runMaintenance(ctx: Ctx): Promise<Record<string, number>> {
  const now = nowOf(ctx);
  return {
    sessions: await deleteExpiredSessions(ctx.db, now),
    loginCodes: await deleteOldLoginCodes(ctx.db, now),
    rateLimits: await deleteExpiredRateLimits(ctx.db, now),
    sentEmails: await deleteOldSentEmails(ctx.db, now),
  };
}
