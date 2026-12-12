import { vi } from "vitest";
import type { Db } from "@/db";
import { saveNeoleapSettings } from "@/db/paymentSettings";
import { encrypt, decrypt } from "@/lib/neoleap/crypto";
import type { Notification, Notifier } from "@/lib/notify";
import type { Ctx } from "@/services/context";

export const KEY = Buffer.alloc(32, 7);
export const RESOURCE_KEY = "0123456789abcdef0123456789abcdef";

export class RecordingNotifier implements Notifier {
  sent: Notification[] = [];
  failWith: Error | null = null;
  async send(n: Notification) {
    if (this.failWith) throw this.failWith;
    this.sent.push(n);
  }
  of<T extends Notification["type"]>(type: T) {
    return this.sent.filter((n): n is Extract<Notification, { type: T }> => n.type === type) as [Extract<Notification, { type: T }>, ...Extract<Notification, { type: T }>[]];
  }
}

export interface RecordedCall {
  url: string;
  headers: Record<string, string>;
  body: any;
  /** decrypted trandata of the first element, if any */
  plain: any;
}

export type Responder = (call: RecordedCall) => unknown;

/** A fetch that records each call and answers with whatever the responder returns (JSON). */
export function fakeGateway(responder: Responder) {
  const calls = [] as unknown as [RecordedCall, ...RecordedCall[]];
  const impl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    const trandata = body?.[0]?.trandata;
    const call: RecordedCall = {
      url: String(url),
      headers: Object.fromEntries(Object.entries((init?.headers ?? {}) as Record<string, string>)),
      body,
      plain: trandata ? JSON.parse(decrypt(trandata, RESOURCE_KEY)!)[0] : null,
    };
    calls.push(call);
    const answer = responder(call);
    return new Response(JSON.stringify(answer), { status: 200, headers: { "content-type": "application/json" } });
  });
  return { calls, fetch: impl as unknown as typeof fetch };
}

/** What the bank's support API answers: an encrypted one-element list. */
export const supportAnswer = (data: Record<string, unknown>) => [{ status: "1", trandata: encrypt(JSON.stringify([data]), RESOURCE_KEY) }];

export const TOKEN_OK = (call: RecordedCall) => [{ status: "1", result: "100201935166561122:https://bank.test/pay" }];

export async function configureGateway(db: Db, over: Record<string, unknown> = {}) {
  await saveNeoleapSettings(
    db,
    {
      tranportalId: "TP1",
      tranportalPassword: "secret-pass",
      resourceKey: RESOURCE_KEY,
      endpointUrl: "https://bank.test/token",
      supportEndpointUrl: "https://bank.test/support",
      isActive: true,
      isSandbox: true,
      ...over,
    },
    KEY,
  );
}

export function makeCtx(db: Db, extra: Partial<Ctx> = {}): Ctx & { notifier: RecordingNotifier } {
  return { db, key: KEY, notifier: new RecordingNotifier(), log: { error: () => {}, info: () => {} }, ...extra } as Ctx & { notifier: RecordingNotifier };
}
