import { refundHandler } from "@/lib/admin-finance-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return refundHandler(runtimeContext(), request, (await params).id);
}
