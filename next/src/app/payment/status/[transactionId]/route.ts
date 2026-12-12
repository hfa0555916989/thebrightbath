import { paymentStatus } from "@/lib/payment-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export async function GET(request: Request, { params }: { params: Promise<{ transactionId: string }> }) {
  return paymentStatus(runtimeContext(), request, (await params).transactionId);
}
