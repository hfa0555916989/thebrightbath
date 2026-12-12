import { eq } from "drizzle-orm";
import { paymentTransactions, bookings } from "@/db/schema";
import { currentUser } from "@/lib/auth/session-cookie";
import { appUrl, route, routePath } from "@/lib/routes";
import { handleGatewayCallback } from "@/services/payments";
import { nowOf, type Ctx } from "@/services/context";

const json = (body: unknown, status = 200) => Response.json(body, { status });

/** Merge query string and body like Laravel's $request->all(). */
async function inputOf(request: Request): Promise<{ input: unknown; isJson: boolean }> {
  const isJson = (request.headers.get("content-type") ?? "").includes("json");
  if (isJson) return { isJson, input: await request.json().catch(() => ({})) };

  const fields: Record<string, string> = Object.fromEntries(new URL(request.url).searchParams);
  if (request.method === "POST") {
    const form = await request.formData().catch(() => null);
    form?.forEach((value, key) => {
      if (typeof value === "string") fields[key] = value;
    });
  }
  return { isJson, input: fields };
}

/** PaymentController::neoleapCallback — responseURL and errorURL both end up here. */
export async function neoleapCallback(ctx: Ctx, request: Request): Promise<Response> {
  const { input, isJson } = await inputOf(request);
  const result = await handleGatewayCallback(ctx, input);
  const paid = result.kind === "success" || result.kind === "already_success";

  if (isJson) {
    // Acknowledge only payments we accepted; anything else gets voided by the gateway.
    return json(paid ? [{ status: "1", result: route("payment.neoleap.response") }] : [{ status: "2", result: null }]);
  }

  const location = paid
    ? routePath("payment.success") + "?" + new URLSearchParams({ payment_id: result.transaction.orderId ?? "" })
    : routePath("payment.failed") + ("transaction" in result && result.transaction.errorMessage ? "?" + new URLSearchParams({ error: result.transaction.errorMessage }) : "");

  return new Response(null, { status: 302, headers: { location: new URL(location, appUrl()).toString() } });
}

const STATUS_LABELS: Record<string, string> = { success: "ناجحة", pending: "قيد الانتظار", failed: "فاشلة", refunded: "مستردة" };

/** PaymentController::getStatus — only for the signed-in owner of the booking. */
export async function paymentStatus(ctx: Ctx, request: Request, transactionId: string): Promise<Response> {
  const user = await currentUser(ctx.db, request, nowOf(ctx));
  if (!user) return json({ message: "Unauthenticated." }, 401);

  const [row] = await ctx.db
    .select({ status: paymentTransactions.status, owner: bookings.userId })
    .from(paymentTransactions)
    .innerJoin(bookings, eq(bookings.id, paymentTransactions.bookingId))
    .where(eq(paymentTransactions.transactionId, transactionId))
    .limit(1);

  if (!row || row.owner !== user.id) return json({ success: false, message: "المعاملة غير موجودة" }, 404);
  return json({ success: true, status: row.status, status_label: STATUS_LABELS[row.status] ?? "غير معروف" });
}
