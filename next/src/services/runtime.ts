import { getDb } from "@/db";
import { encryptionKeyFromEnv } from "@/lib/crypto/secret";
import type { Notifier } from "@/lib/notify";
import type { Ctx } from "./context";

/** Placeholder until the Resend implementation (phase 6): records what would be sent. */
const logNotifier: Notifier = {
  async send(notification) {
    console.info("notification", notification);
  },
};

export const runtimeContext = (): Ctx => ({ db: getDb(), notifier: logNotifier, key: encryptionKeyFromEnv() });
