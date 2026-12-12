import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { paymentTransactions } from "@/db/schema";
import { getView } from "@/views/context";
import { PhpDate } from "@/views/helpers";
import { Seo } from "@/views/Seo";
import { PaymentPending } from "@/views/payment/Pending";
import { PaymentSuccess } from "@/views/payment/Success";

export const dynamic = "force-dynamic";

/** PaymentController::paymentSuccess — details only for a transaction the bank really confirmed. */
export default async function Page({ searchParams }: { searchParams: Promise<{ payment_id?: string | string[] }> }) {
  const raw = (await searchParams).payment_id;
  const paymentId = typeof raw === "string" && raw !== "" ? raw : null;
  const view = await getView();
  const [transaction] = paymentId ? await getDb().select().from(paymentTransactions).where(eq(paymentTransactions.orderId, paymentId)).limit(1) : [];

  if (transaction?.status !== "success") {
    return (
      <>
        <Seo title="جاري معالجة الدفع" noindex />
        <PaymentPending view={view} />
      </>
    );
  }
  return (
    <>
      <Seo title="تمت عملية الدفع بنجاح" noindex />
      <PaymentSuccess view={view} transaction={{ transaction_id: transaction.transactionId, amount: transaction.amount, currency: transaction.currency, paid_at: transaction.paidAt ? new PhpDate(transaction.paidAt) : null }} />
    </>
  );
}
