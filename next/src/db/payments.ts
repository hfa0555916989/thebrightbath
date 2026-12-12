import { effectiveCommissionRate } from "./commission";
import { randomBytes } from "node:crypto";
import { and, between, eq, sql } from "drizzle-orm";
import { evaluateCallback, evaluateResult, RECONCILE_MAX_AGE_MINUTES, RECONCILE_MIN_AGE_MINUTES, type ResultOutcome } from "@/lib/neoleap/callback";
import { normalize, type GatewayFields } from "@/lib/neoleap/crypto";
import { addMinutes } from "@/lib/time";
import { paymentConfirmation, splitEarnings } from "@/lib/booking/domain";
import type { Db } from "./index";
import { bookings, consultants, paymentTransactions, payments } from "./schema";

export type TransactionRow = typeof paymentTransactions.$inferSelect;

const GENERIC_FAILURE = "فشل في عملية الدفع";

/** Merge into the stored gateway_response (jsonb) without losing earlier keys. */
const mergedResponse = (current: TransactionRow["gatewayResponse"] | undefined, patch: Record<string, unknown>) => ({ ...(current ?? {}), ...patch });

const trackIdOf = (t: TransactionRow): string => String(t.gatewayResponse?.track_id ?? "");

// ── Starting a payment ─────────────────────────────────────────────────

export interface NewTransaction {
  bookingId: number;
  /** trackId we sent to the gateway */
  trackId: string;
  /** paymentId the gateway returned */
  paymentId: string;
  amount: number;
  customerEmail: string | null;
  customerPhone: string | null;
  /** Kept with the transaction for later inquiry/refund calls. */
  customerIp: string | null;
}

export async function createPendingTransaction(db: Db, input: NewTransaction): Promise<TransactionRow> {
  const [row] = await db
    .insert(paymentTransactions)
    .values({
      transactionId: input.trackId,
      orderId: input.paymentId,
      bookingId: input.bookingId,
      amount: input.amount.toFixed(2),
      amountCents: Math.round(input.amount * 100),
      currency: "SAR",
      status: "pending",
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      gatewayResponse: {
        gateway: "neoleap",
        track_id: input.trackId,
        payment_id: input.paymentId,
        customer_ip: input.customerIp,
      },
    })
    .returning();

  return row!;
}

export async function findTransactionByPaymentId(db: Db, paymentId: string): Promise<TransactionRow | null> {
  const [row] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.orderId, paymentId)).limit(1);
  return row ?? null;
}

// ── Confirming a booking ───────────────────────────────────────────────

export type Confirmation = "confirmed" | "recorded_only" | "already_paid";

/**
 * The only place a booking becomes paid and confirmed (BookingPaymentService::confirm).
 * Runs under a row lock, so a notification and a browser redirect arriving together
 * confirm once. "recorded_only" means money arrived for a booking that is no longer
 * awaiting payment: it is recorded, not confirmed, and needs a manual refund.
 */
export async function confirmBookingPayment(db: Db, transaction: TransactionRow, now: Date = new Date()): Promise<Confirmation> {
  return db.transaction(async (tx) => {
    const [booking] = await tx.select().from(bookings).where(eq(bookings.id, transaction.bookingId)).for("update");
    if (!booking) return "already_paid";

    const decision = paymentConfirmation({ status: booking.status, paymentStatus: booking.paymentStatus });
    if (decision === "already_paid") return "already_paid";

    await tx.insert(payments).values({
      paymentId: `PAY-${randomBytes(7).toString("hex").toUpperCase()}-${Math.floor(now.getTime() / 1000)}`,
      bookingId: booking.id,
      userId: booking.userId,
      amount: transaction.amount,
      currency: transaction.currency,
      status: "completed",
      paymentMethod: transaction.paymentMethod ?? "card",
      gateway: "neoleap",
      gatewayTransactionId: transaction.transactionId,
      cardBrand: transaction.cardType,
      cardLastFour: transaction.cardLastFour,
      completedAt: now,
    });

    const paid = { paymentStatus: "paid" as const, paidAt: now, paymentMethod: "neoleap", transactionId: transaction.transactionId };

    if (decision === "record_only") {
      await tx.update(bookings).set(paid).where(eq(bookings.id, booking.id));
      return "recorded_only";
    }

    const [consultant] = await tx.select({ rate: consultants.commissionRate }).from(consultants).where(eq(consultants.id, booking.consultantId));
    const earnings = splitEarnings(Number(booking.price), await effectiveCommissionRate(tx, consultant?.rate));

    await tx
      .update(bookings)
      .set({
        ...paid,
        status: "confirmed",
        consultantEarnings: earnings.consultantEarnings.toFixed(2),
        adminEarnings: earnings.adminEarnings.toFixed(2),
      })
      .where(eq(bookings.id, booking.id));
    await tx
      .update(consultants)
      .set({ totalSessions: sql`${consultants.totalSessions} + 1` })
      .where(eq(consultants.id, booking.consultantId));

    return "confirmed";
  });
}

// ── Gateway results ────────────────────────────────────────────────────

export type CallbackResult =
  | { kind: "unknown" }
  | { kind: "rejected" }
  | { kind: "already_success"; transaction: TransactionRow }
  | { kind: "failed"; transaction: TransactionRow }
  | { kind: "success"; transaction: TransactionRow; confirmation: Confirmation };

/**
 * Store a verified, matched result on the transaction and — only for a captured payment
 * of the full amount — confirm the booking (NeoleapService::applyResult).
 */
async function applyResult(db: Db, transaction: TransactionRow, data: GatewayFields, now: Date): Promise<CallbackResult> {
  const outcome: ResultOutcome = evaluateResult({ amount: Number(transaction.amount) }, data);
  const gatewayResponse = mergedResponse(transaction.gatewayResponse, outcome.gatewayResponse);

  const [updated] = await db
    .update(paymentTransactions)
    .set({
      paymentMethod: outcome.paymentMethod,
      cardType: outcome.cardType,
      cardLastFour: outcome.cardLastFour,
      gatewayResponse,
      ...(outcome.outcome === "success"
        ? { status: "success", paidAt: now, ...(outcome.transactionId && { transactionId: outcome.transactionId }) }
        : { status: "failed", errorMessage: outcome.message }),
    })
    .where(eq(paymentTransactions.id, transaction.id))
    .returning();

  if (outcome.outcome !== "success") {
    return { kind: "failed", transaction: updated! };
  }

  const confirmation = await confirmBookingPayment(db, updated!, now);
  return { kind: "success", transaction: updated!, confirmation };
}

/**
 * Process anything the gateway sends back — the server notification or the customer's
 * browser redirect (NeoleapService::handleCallback). Idempotent, and safe when both
 * arrive at once: the transaction row is locked while its state is decided.
 */
export async function processGatewayCallback(db: Db, input: unknown, resourceKey: string, now: Date = new Date()): Promise<CallbackResult> {
  const paymentId = String(normalize(input).paymentid ?? "");
  const found = paymentId === "" ? null : await findTransactionByPaymentId(db, paymentId);
  if (!found) return { kind: "unknown" };

  return db.transaction(async (tx) => {
    const [locked] = await tx.select().from(paymentTransactions).where(eq(paymentTransactions.id, found.id)).for("update");
    const current = locked!;

    const decision = evaluateCallback(
      input,
      { paymentId, status: current.status, trackId: trackIdOf(current), amount: Number(current.amount) },
      resourceKey,
    );

    switch (decision.kind) {
      case "unknown":
      case "rejected":
        return { kind: decision.kind };
      case "already_success":
        return { kind: "already_success", transaction: current };
      case "error_report": {
        const [failed] = await tx
          .update(paymentTransactions)
          .set({
            status: "failed",
            errorMessage: decision.message || GENERIC_FAILURE,
            gatewayResponse: mergedResponse(current.gatewayResponse, { error: decision.error }),
          })
          .where(eq(paymentTransactions.id, current.id))
          .returning();
        return { kind: "failed", transaction: failed! };
      }
      case "result":
        return applyResult(tx, current, decision.data, now);
    }
  });
}

// ── Reconciliation & refunds ───────────────────────────────────────────

/** Payments still pending 15 minutes to 2 days after they started. */
export async function findPendingForReconcile(db: Db, now: Date): Promise<TransactionRow[]> {
  return db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.status, "pending"),
        between(
          paymentTransactions.createdAt,
          addMinutes(now, -RECONCILE_MAX_AGE_MINUTES),
          addMinutes(now, -RECONCILE_MIN_AGE_MINUTES),
        ),
      ),
    );
}

/** Apply a decrypted inquiry answer (action 8) to a pending transaction. */
export async function applyInquiryResult(db: Db, transactionId: number, data: GatewayFields, now: Date = new Date()): Promise<CallbackResult> {
  const [row] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.id, transactionId));
  if (!row) return { kind: "unknown" };
  if (row.status === "success") return { kind: "already_success", transaction: row };

  return applyResult(db, row, data, now);
}

/** The refundable (paid) transaction of a booking, newest first. */
export async function findRefundableTransaction(db: Db, bookingId: number): Promise<TransactionRow | null> {
  const [row] = await db
    .select()
    .from(paymentTransactions)
    .where(and(eq(paymentTransactions.bookingId, bookingId), sql`${paymentTransactions.status} in ('success', 'refunded')`))
    .orderBy(sql`${paymentTransactions.id} desc`)
    .limit(1);
  return row ?? null;
}

/**
 * Claim a refund under a row lock so two requests can't refund twice. Returns the
 * refund state found *before* this call ('requested' is written when it proceeds).
 */
export async function claimRefund(db: Db, transactionId: number): Promise<string | null> {
  return db.transaction(async (tx) => {
    const [locked] = await tx.select().from(paymentTransactions).where(eq(paymentTransactions.id, transactionId)).for("update");
    const previous = (locked?.gatewayResponse?.refund_status as string | undefined) ?? null;

    if (locked && !["refunded", "processing", "requested"].includes(previous ?? "")) {
      await tx
        .update(paymentTransactions)
        .set({ gatewayResponse: mergedResponse(locked.gatewayResponse, { refund_status: "requested" }) })
        .where(eq(paymentTransactions.id, transactionId));
    }

    return previous;
  });
}

export async function recordRefundOutcome(
  db: Db,
  transaction: TransactionRow,
  status: "refunded" | "processing" | "failed",
  detail: { reason: string; result: unknown; refundTransId: unknown },
  now: Date = new Date(),
): Promise<void> {
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(paymentTransactions).where(eq(paymentTransactions.id, transaction.id)).for("update");

    await tx
      .update(paymentTransactions)
      .set({
        ...(status === "refunded" && { status: "refunded" }),
        gatewayResponse: mergedResponse(current?.gatewayResponse, {
          refund_status: status,
          refund_result: detail.result ?? null,
          refund_trans_id: detail.refundTransId ?? null,
          refund_reason: detail.reason,
          refund_at: now.toISOString(),
        }),
      })
      .where(eq(paymentTransactions.id, transaction.id));

    if (status === "refunded") {
      await tx.update(bookings).set({ paymentStatus: "refunded" }).where(eq(bookings.id, transaction.bookingId));
      await tx
        .update(payments)
        .set({ status: "refunded", refundedAt: now, refundAmount: transaction.amount, refundReason: detail.reason })
        .where(eq(payments.bookingId, transaction.bookingId));
    } else if (status === "processing") {
      await tx.update(payments).set({ refundReason: detail.reason }).where(eq(payments.bookingId, transaction.bookingId));
    }
  });
}
