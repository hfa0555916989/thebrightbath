import { decryptTrandata, normalize, type GatewayFields } from "./crypto";

const GENERIC_FAILURE = "فشل في عملية الدفع";
const AMOUNT_TOLERANCE = 0.005;

export interface TransactionState {
  /** order_id: the gateway's paymentId */
  paymentId: string;
  status: string;
  /** trackId we sent (gateway_response.track_id) */
  trackId: string;
  amount: number;
}

export type CallbackDecision =
  /** unknown payment id: nothing is acknowledged */
  | { kind: "unknown" }
  /** success is final: the gateway may report it several times */
  | { kind: "already_success" }
  /** plain error report (validation/timeout): nothing proves a payment */
  | { kind: "error_report"; message: string; error: GatewayFields }
  /** could not be decrypted with our key, or ids do not match: untrusted */
  | { kind: "rejected" }
  | { kind: "result"; data: GatewayFields };

/**
 * Decide what to do with a message from the gateway (server notification or the
 * customer's browser redirect). Mirrors NeoleapService::handleCallback.
 */
export function evaluateCallback(
  input: unknown,
  transaction: TransactionState | null,
  resourceKey: string,
): CallbackDecision {
  const fields = normalize(input);
  const paymentId = String(fields.paymentid ?? "");

  if (transaction === null || paymentId === "" || transaction.paymentId !== paymentId) {
    return { kind: "unknown" };
  }
  if (transaction.status === "success") {
    return { kind: "already_success" };
  }

  const trandata = String(fields.trandata ?? "");
  if (trandata === "") {
    return {
      kind: "error_report",
      message: String(fields.errortext ?? fields.error ?? GENERIC_FAILURE),
      error: Object.fromEntries(Object.entries(fields).filter(([key]) => key === "error" || key === "errortext")),
    };
  }

  const data = decryptTrandata(trandata, resourceKey);
  if (data === null || String(data.paymentid ?? "") !== paymentId || String(data.trackid ?? "") !== transaction.trackId) {
    return { kind: "rejected" };
  }

  return { kind: "result", data };
}

const isCaptured = (data: GatewayFields): boolean => String(data.result ?? "").trim().toUpperCase() === "CAPTURED";

export interface ResultOutcome {
  /** success: confirm the booking · amount_mismatch: money moved but not the order amount · failed */
  outcome: "success" | "amount_mismatch" | "failed";
  message: string | null;
  transactionId: string | null;
  paymentMethod: string;
  cardType: string | null;
  cardLastFour: string | null;
  gatewayResponse: Record<string, unknown>;
}

const present = (value: unknown): value is string | number => value !== undefined && value !== null && value !== "";

/**
 * A payment is accepted only when the decrypted result is CAPTURED *and* the amount
 * equals the transaction's amount (the ids were already matched by evaluateCallback).
 */
export function evaluateResult(transaction: Pick<TransactionState, "amount">, data: GatewayFields): ResultOutcome {
  const captured = isCaptured(data);
  const amountMatches = Math.abs(Number(data.amt ?? 0) - transaction.amount) < AMOUNT_TOLERANCE;

  const outcome = captured ? (amountMatches ? "success" : "amount_mismatch") : "failed";
  const message =
    outcome === "success"
      ? null
      : outcome === "amount_mismatch"
        ? "المبلغ المدفوع لا يطابق مبلغ الطلب"
        : String(data.result ?? data.errortext ?? GENERIC_FAILURE);

  return {
    outcome,
    message,
    transactionId: outcome === "success" && present(data.transid) ? String(data.transid) : null,
    paymentMethod: data.cardtype != null ? String(data.cardtype).toLowerCase() : "card",
    cardType: data.cardtype != null ? String(data.cardtype) : null,
    cardLastFour: data.card != null ? String(data.card).slice(-4) : null,
    gatewayResponse: {
      result: data.result ?? null,
      trans_id: data.transid ?? null,
      ref: data.ref ?? null,
      auth_code: data.authcode ?? null,
      auth_resp_code: data.authrespcode ?? null,
      amt: data.amt ?? null,
    },
  };
}

const FINAL_NEGATIVE_RESULTS = ["NOT CAPTURED", "DENIED BY RISK", "HOST TIMEOUT", "NOT APPROVED"];

/**
 * Inquiry (action 8) answer for a pending payment: apply only answers we understand,
 * anything else stays pending for a human (NeoleapService::reconcilePending).
 */
export function inquiryAction(data: GatewayFields | null, orderId: string): "apply" | "skip" {
  if (data === null || String(data.paymentid ?? orderId) !== orderId) return "skip";

  const result = String(data.result ?? "").trim().toUpperCase();
  if (result === "CAPTURED" && data.amt !== undefined && data.amt !== null) return "apply";
  return FINAL_NEGATIVE_RESULTS.includes(result) ? "apply" : "skip";
}

/** Pending payments are queried between 15 minutes and 2 days after creation. */
export const RECONCILE_MIN_AGE_MINUTES = 15;
export const RECONCILE_MAX_AGE_MINUTES = 2 * 24 * 60;

export type RefundStatus = "refunded" | "processing" | "failed";

/** Already claimed/finished refund → report its state instead of refunding twice. */
export function refundClaim(previous: string | null | undefined): "proceed" | "refunded" | "processing" {
  if (previous === "refunded" || previous === "processing") return previous;
  return previous === "requested" ? "processing" : "proceed";
}

export function refundStatus(result: unknown): RefundStatus {
  switch (String(result ?? "").trim().toUpperCase()) {
    case "CAPTURED":
      return "refunded";
    case "PROCESSING":
      return "processing";
    default:
      return "failed";
  }
}
