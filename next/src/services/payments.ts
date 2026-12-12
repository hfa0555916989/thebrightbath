import { applyInquiryResult, claimRefund, createPendingTransaction, findPendingForReconcile, findRefundableTransaction, processGatewayCallback, recordRefundOutcome, type CallbackResult } from "@/db/payments";
import { canTakePayments, getNeoleapSettings, isConfigured, type NeoleapSettings } from "@/db/paymentSettings";
import { inquiryAction, refundClaim, refundStatus, type RefundStatus } from "@/lib/neoleap/callback";
import { ACTION_INQUIRY, ACTION_REFUND, compactTimestamp, GatewayError, NeoleapGateway, newTrackId } from "@/lib/neoleap/gateway";
import { notifySafely } from "@/lib/notify";
import { loadParties, nowOf, UserFacingError, type Ctx } from "./context";

const logOf = (ctx: Ctx) => ctx.log ?? console;

function gatewayFrom(ctx: Ctx, settings: NeoleapSettings): NeoleapGateway {
  return new NeoleapGateway(
    {
      tranportalId: settings.tranportalId!,
      tranportalPassword: settings.tranportalPassword!,
      resourceKey: settings.resourceKey!,
      endpointUrl: settings.endpointUrl!,
      supportEndpointUrl: settings.supportEndpointUrl,
    },
    ctx.fetch,
    logOf(ctx),
  );
}

// ── Starting a payment (PaymentController::initiatePayment) ─────────────

/** Returns the bank's payment page URL for an approved booking of this client. */
export async function createPaymentForBooking(ctx: Ctx, input: { bookingId: number; userId: number; ips: string[] }): Promise<string> {
  const settings = await getNeoleapSettings(ctx.db, ctx.key);
  if (!canTakePayments(settings)) throw new UserFacingError("بوابة الدفع غير متاحة حالياً", 503);

  const parties = await loadParties(ctx.db, input.bookingId);
  if (!parties || parties.booking.userId !== input.userId) throw new UserFacingError("غير مصرح", 403);

  const { booking, client } = parties;
  if (booking.paymentStatus === "paid") throw new UserFacingError("تم دفع هذا الحجز مسبقاً");
  if (booking.status !== "approved") throw new UserFacingError("لا يمكن الدفع لهذا الحجز قبل موافقة المستشار");

  const amount = Number(booking.price);
  if (!(amount > 0)) throw new UserFacingError("مبلغ الدفع غير صحيح");

  const trackId = newTrackId(booking.id, nowOf(ctx));
  const { paymentId, paymentUrl } = await gatewayFrom(ctx, settings!).requestPaymentToken(amount, trackId, input.ips, String(booking.id));

  await createPendingTransaction(ctx.db, {
    bookingId: booking.id,
    trackId,
    paymentId,
    amount,
    customerEmail: client.email,
    customerPhone: client.phone,
    customerIp: input.ips[0] ?? null,
  });

  return paymentUrl;
}

/** Admin "test connection": a 1.00 SAR token request; nothing is charged unless someone pays. */
export async function testConnection(ctx: Ctx, ips: string[]): Promise<{ success: boolean; message: string }> {
  const settings = await getNeoleapSettings(ctx.db, ctx.key);
  if (!isConfigured(settings)) return { success: false, message: "أكمل جميع حقول الربط أولاً" };

  try {
    await gatewayFrom(ctx, settings).requestPaymentToken(1.0, "9" + compactTimestamp(nowOf(ctx)), ips);
    return { success: true, message: "تم الاتصال بنجاح! البيانات صحيحة والبوابة أنشأت صفحة دفع تجريبية." };
  } catch (error) {
    if (error instanceof GatewayError) return { success: false, message: error.message };
    throw error;
  }
}

// ── Results from the bank ──────────────────────────────────────────────

/** Emails sent once a booking has really become paid and confirmed. */
export async function notifyPaid(ctx: Ctx, bookingId: number): Promise<void> {
  const parties = await loadParties(ctx.db, bookingId);
  if (!parties) return;

  const send = (n: Parameters<typeof notifySafely>[1]) => notifySafely(ctx.notifier, n, logOf(ctx));
  await send({ type: "booking_confirmation", bookingId, to: parties.client.email, audience: "client", withPayment: true });
  await send({ type: "booking_confirmation", bookingId, to: parties.consultantEmail, audience: "consultant", withPayment: true });
  await send({ type: "invoice", bookingId, to: parties.client.email });
  await send({ type: "consultant_earnings", bookingId, to: parties.consultantEmail });
}

/** The server notification or the customer's redirect (NeoleapService::handleCallback). */
export async function handleGatewayCallback(ctx: Ctx, input: unknown): Promise<CallbackResult> {
  const settings = await getNeoleapSettings(ctx.db, ctx.key);
  if (!settings?.resourceKey) return { kind: "unknown" };

  const result = await processGatewayCallback(ctx.db, input, settings.resourceKey, nowOf(ctx));
  if (result.kind === "success" && result.confirmation === "confirmed") {
    await notifyPaid(ctx, result.transaction.bookingId);
  }
  return result;
}

// ── Refunds (NeoleapService::refundBooking) ────────────────────────────

export async function refundBooking(ctx: Ctx, bookingId: number, reason: string, ips: string[] = []): Promise<RefundStatus> {
  const log = logOf(ctx);
  const transaction = await findRefundableTransaction(ctx.db, bookingId);
  const settings = await getNeoleapSettings(ctx.db, ctx.key);

  if (!transaction || !isConfigured(settings) || !settings.supportEndpointUrl) {
    log.error("Neoleap refund not possible — refund manually", { bookingId, hasTransaction: !!transaction });
    return "failed";
  }

  const claim = refundClaim(await claimRefund(ctx.db, transaction.id));
  if (claim !== "proceed") return claim;

  const response = transaction.gatewayResponse ?? {};
  const data = await gatewayFrom(ctx, settings).supportRequest(
    {
      amt: Number(transaction.amount).toFixed(2),
      action: ACTION_REFUND,
      trackId: newTrackId(bookingId, nowOf(ctx)),
      udf5: "TRANID",
      transId: String(response.trans_id ?? transaction.transactionId),
    },
    ips.length ? ips : [String(response.customer_ip ?? "")],
  );

  const status = refundStatus(data?.result);
  await recordRefundOutcome(ctx.db, transaction, status, { reason, result: data?.result, refundTransId: data?.transid }, nowOf(ctx));

  if (status === "failed") log.error("Neoleap refund failed — refund manually", { bookingId, result: data?.result ?? null });
  return status;
}

// ── Reconciliation (payments:reconcile) ────────────────────────────────

/** Ask the bank about payments still pending after 15 minutes; returns how many were settled. */
export async function reconcilePending(ctx: Ctx): Promise<number> {
  const settings = await getNeoleapSettings(ctx.db, ctx.key);
  if (!isConfigured(settings) || !settings.supportEndpointUrl) return 0;

  const gateway = gatewayFrom(ctx, settings);
  let resolved = 0;

  for (const transaction of await findPendingForReconcile(ctx.db, nowOf(ctx))) {
    const response = transaction.gatewayResponse ?? {};
    const data = await gateway.supportRequest(
      {
        amt: Number(transaction.amount).toFixed(2),
        action: ACTION_INQUIRY,
        trackId: String(response.track_id ?? ""),
        udf5: "PaymentID",
        transId: String(transaction.orderId),
      },
      [String(response.customer_ip ?? "")],
    );

    if (!data || inquiryAction(data, String(transaction.orderId)) === "skip") {
      logOf(ctx).info("Neoleap inquiry: undetermined result, left pending", { paymentId: transaction.orderId });
      continue;
    }

    const result = await applyInquiryResult(ctx.db, transaction.id, data, nowOf(ctx));
    resolved++;
    if (result.kind === "success" && result.confirmation === "confirmed") await notifyPaid(ctx, transaction.bookingId);
  }

  return resolved;
}

