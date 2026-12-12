import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { PaymentFailed } from "@/views/payment/Failed";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const raw = (await searchParams).error;
  return (
    <>
      <Seo title="فشلت عملية الدفع" noindex />
      <PaymentFailed view={await getView()} error={typeof raw === "string" ? raw : null} />
    </>
  );
}
