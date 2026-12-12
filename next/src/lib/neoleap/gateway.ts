import { randomInt } from "node:crypto";
import { encrypt, decryptTrandata, normalize, type GatewayFields } from "./crypto";
import { route } from "@/lib/routes";
import { APP_TIMEZONE } from "@/lib/time";

export const ACTION_PURCHASE = "1";
export const ACTION_REFUND = "2";
export const ACTION_INQUIRY = "8";
export const CURRENCY_SAR = "682";

export interface GatewayCredentials {
  tranportalId: string;
  tranportalPassword: string;
  resourceKey: string;
  endpointUrl: string;
  supportEndpointUrl: string | null;
}

/** Shown to the customer / admin; the optional code is the gateway's own. */
export class GatewayError extends Error {}

/** Header value the gateway requires: the customer's IPs, empty ones dropped. */
export const forwardedFor = (ips: ReadonlyArray<string | null | undefined>): string => ips.filter((ip) => !!ip).join(",");

/** ymdHis in the app time zone, e.g. 261010101530. */
export function compactTimestamp(now: Date, timeZone: string = APP_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "2-digit", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return get("year") + get("month") + get("day") + get("hour") + get("minute") + get("second");
}

/** prefix + ymdHis + random 10–99 (NeoleapService::newTrackId). */
export const newTrackId = (prefix: number | string, now: Date): string => `${prefix}${compactTimestamp(now)}${randomInt(10, 100)}`;

export type FetchLike = typeof fetch;

export class NeoleapGateway {
  constructor(
    private readonly credentials: GatewayCredentials,
    private readonly fetchImpl: FetchLike = fetch,
    private readonly log: Pick<Console, "error" | "info"> = console,
  ) {}

  get canUseSupportApi(): boolean {
    return !!this.credentials.supportEndpointUrl;
  }

  /** Ask for a payment page; returns the gateway's paymentId and the URL to send the customer to. */
  async requestPaymentToken(amount: number, trackId: string, customerIps: string[], reference = ""): Promise<{ paymentId: string; paymentUrl: string }> {
    const responseUrl = route("payment.neoleap.response");
    const errorUrl = route("payment.neoleap.error");
    const c = this.credentials;

    const plain = [
      {
        amt: amount.toFixed(2),
        action: ACTION_PURCHASE,
        password: c.tranportalPassword,
        id: c.tranportalId,
        currencyCode: CURRENCY_SAR,
        trackId,
        responseURL: responseUrl,
        errorURL: errorUrl,
        udf1: reference,
        langid: "ar",
      },
    ];

    const response = await this.post(c.endpointUrl, customerIps, [
      { id: c.tranportalId, trandata: encrypt(JSON.stringify(plain), c.resourceKey), responseURL: responseUrl, errorURL: errorUrl },
    ]);

    const json = await response.json().catch(() => null);
    const body: Record<string, unknown> = Array.isArray(json) ? (json[0] ?? {}) : (json ?? {});
    const result = String(body.result ?? "");

    if (!response.ok || String(body.status ?? "") !== "1" || !result.includes(":")) {
      this.log.error("Neoleap: payment token request failed", { trackId, httpStatus: response.status, error: body.error ?? null, errorText: body.errorText ?? null });
      throw new GatewayError("تعذر بدء عملية الدفع" + (body.error ? ` (${String(body.error)})` : ""));
    }

    // "result" is "<paymentId>:<payment page URL>"
    const at = result.indexOf(":");
    const paymentId = result.slice(0, at);
    return { paymentId, paymentUrl: `${result.slice(at + 1)}?PaymentID=${paymentId}` };
  }

  /** Refund / inquiry call. Decrypted answer, or null when the call or the answer is unusable. */
  async supportRequest(fields: Record<string, string>, ips: string[]): Promise<GatewayFields | null> {
    const c = this.credentials;
    const plain = [{ id: c.tranportalId, password: c.tranportalPassword, currencyCode: CURRENCY_SAR, ...fields }];

    let response: Response;
    try {
      response = await this.post(c.supportEndpointUrl!, ips, [{ id: c.tranportalId, trandata: encrypt(JSON.stringify(plain), c.resourceKey) }]);
    } catch (error) {
      this.log.error("Neoleap support request failed", { action: fields.action, error: String(error) });
      return null;
    }

    const body = normalize(await response.json().catch(() => ({})));
    const trandata = body.trandata;
    if (typeof trandata === "string" && trandata !== "") {
      const data = decryptTrandata(trandata, c.resourceKey);
      if (data) return data;
    }

    this.log.error("Neoleap support request rejected", { action: fields.action, httpStatus: response.status, status: body.status ?? null, error: body.error ?? null, errorText: body.errortext ?? null });
    return null;
  }

  private post(url: string, ips: string[], body: unknown): Promise<Response> {
    return this.fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-FORWARDED-FOR": forwardedFor(ips) },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
  }
}
