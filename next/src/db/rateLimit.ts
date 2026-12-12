import { lt, sql } from "drizzle-orm";
import type { Rule, Throttle } from "@/lib/auth/rate-limit";
import { addMinutes } from "@/lib/time";
import type { Db } from "./index";
import { rateLimits } from "./schema";

/**
 * Count one hit against every rule in a single atomic upsert each. Windows are fixed:
 * the first hit opens one, and it resets `windowSeconds` later. Counting happens even
 * when a rule is already exceeded, so hammering doesn't shorten the lockout.
 */
export async function hit(db: Db, rules: Rule[], now: Date = new Date()): Promise<Throttle> {
  let retryAfterSeconds = 0;

  for (const rule of rules) {
    const resetAt = addMinutes(now, rule.windowSeconds / 60);
    const [row] = await db
      .insert(rateLimits)
      .values({ key: rule.key, count: 1, resetAt })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: {
          count: sql`case when ${rateLimits.resetAt} <= ${now} then 1 else ${rateLimits.count} + 1 end`,
          resetAt: sql`case when ${rateLimits.resetAt} <= ${now} then ${resetAt} else ${rateLimits.resetAt} end`,
        },
      })
      .returning({ count: rateLimits.count, resetAt: rateLimits.resetAt });

    if (row && row.count > rule.max) {
      retryAfterSeconds = Math.max(retryAfterSeconds, Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000));
    }
  }

  return retryAfterSeconds > 0 ? { allowed: false, retryAfterSeconds } : { allowed: true };
}

export async function clear(db: Db, rules: Rule[]): Promise<void> {
  for (const rule of rules) await db.delete(rateLimits).where(sql`${rateLimits.key} = ${rule.key}`);
}

/** Counters whose window has passed are dead weight. */
export async function deleteExpiredRateLimits(db: Db, now: Date = new Date()): Promise<number> {
  return (await db.delete(rateLimits).where(lt(rateLimits.resetAt, now)).returning({ key: rateLimits.key })).length;
}
