import { NextResponse } from "next/server";
import { adminRefund, saveBookingFlowSettings } from "@/services/bookings";
import { transactionBookingId } from "@/db/adminFinance";
import { withAdmin } from "@/lib/admin-http";
import { backOf, formOf } from "@/lib/auth/http";
import { go, idOf } from "@/lib/booking-http";
import { clientIps } from "@/lib/client-ip";
import { routePath } from "@/lib/routes";
import { UserFacingError, type Ctx } from "@/services/context";
import { testConnection } from "@/services/payments";
import { safeOld } from "@/views/flash";

/** PUT {admin}/payment-settings/booking-flow (forms send POST + _method=PUT) */
export const bookingFlowHandler = (ctx: Ctx, request: Request) =>
  withAdmin(ctx, request, async () => {
    const form = await formOf(request);
    const index = routePath("admin.payment-settings.index");
    try {
      const message = await saveBookingFlowSettings(ctx, { paymentsRequired: form.payments_required === "1", adminNotificationEmail: form.admin_notification_email });
      return go(request, index, { success: message });
    } catch (error) {
      if (!(error instanceof UserFacingError)) throw error;
      return go(request, backOf(request, index), { errors: { admin_notification_email: error.message }, old: safeOld({ admin_notification_email: form.admin_notification_email }) });
    }
  });

/** POST {admin}/payment-settings/test → JSON for the "اختبار الاتصال" button */
export const testConnectionHandler = (ctx: Ctx, request: Request) =>
  withAdmin(ctx, request, async () => NextResponse.json(await testConnection(ctx, clientIps(request.headers))));

/** POST {admin}/payment-settings/transactions/{transaction}/refund */
export const refundHandler = (ctx: Ctx, request: Request, transactionId: string) =>
  withAdmin(ctx, request, async () => {
    const back = backOf(request, routePath("admin.payment-settings.transactions"));
    const transaction = await transactionBookingId(ctx.db, idOf(transactionId));
    if (!transaction) return new NextResponse("Not Found", { status: 404 });
    try {
      return go(request, back, { success: await adminRefund(ctx, transaction.bookingId, clientIps(request.headers)) });
    } catch (error) {
      if (!(error instanceof UserFacingError)) throw error;
      return go(request, back, { error: error.message });
    }
  });
