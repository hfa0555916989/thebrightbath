import { after } from "next/server";
import { getDb } from "@/db";
import { encryptionKeyFromEnv } from "@/lib/crypto/secret";
import { dailyConfigFromEnv } from "@/lib/daily/client";
import { mailConfigFromEnv } from "@/lib/email/resend";
import { blobPrivateStore, blobPublicStore } from "@/lib/storage/blob-store";
import type { Ctx } from "./context";
import { deliverPending, OutboxNotifier } from "./mail";

/**
 * The real dependencies. Emails are stored first, then delivered once the response has
 * gone out (`after`); anything that fails is retried by the emails-flush cron job.
 */
export function runtimeContext(): Ctx {
  const ctx: Ctx = {
    db: getDb(),
    key: encryptionKeyFromEnv(),
    daily: dailyConfigFromEnv(),
    store: blobPrivateStore,
    uploads: blobPublicStore,
    notifier: { send: async () => {} },
  };

  ctx.notifier = new OutboxNotifier(ctx, () => {
    try {
      after(() => deliverPending(ctx, mailConfigFromEnv()).then(() => undefined));
    } catch {
      // not inside a request (script/cron): the flush job will pick it up
    }
  });

  return ctx;
}
