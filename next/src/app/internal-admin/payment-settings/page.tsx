import { saveGatewayAction } from "../actions";
import { getDb } from "@/db";
import { paymentStats, recentTransactions } from "@/db/adminFinance";
import { getNeoleapSettings } from "@/db/paymentSettings";
import { adminContext } from "@/lib/admin-page";
import { ADMIN_EMAIL_SETTING, paymentsRequired } from "@/services/bookings";
import { getSetting } from "@/db/siteSettings";
import { runtimeContext } from "@/services/runtime";
import { AdminFrame } from "@/views/admin/Frame";
import { AdminPaymentSettings } from "@/views/admin/PaymentSettings";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { view, newAttemptsCount } = await adminContext();
  const ctx = runtimeContext();
  const gateway = await getNeoleapSettings(ctx.db, ctx.key);
  return (
    <AdminFrame view={view} active="admin.payment-settings.index" newAttemptsCount={newAttemptsCount}>
      <AdminPaymentSettings
        view={view}
        settings={
          gateway && {
            tranportal_id: gateway.tranportalId,
            has_password: Boolean(gateway.tranportalPassword),
            has_resource_key: Boolean(gateway.resourceKey),
            endpoint_url: gateway.endpointUrl,
            support_endpoint_url: gateway.supportEndpointUrl,
            is_sandbox: gateway.isSandbox,
            is_active: gateway.isActive,
          }
        }
        transactions={await recentTransactions(ctx.db, 10)}
        stats={await paymentStats(ctx.db)}
        paymentsRequired={await paymentsRequired(ctx)}
        adminNotificationEmail={await getSetting(ctx.db, ADMIN_EMAIL_SETTING, "")}
        supervisorEmail={process.env.SUPERVISOR_EMAIL?.trim() || null}
        saveGatewayAction={saveGatewayAction}
      />
    </AdminFrame>
  );
}
