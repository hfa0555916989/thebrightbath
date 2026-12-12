import { payHandler } from "@/lib/booking-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  return payHandler(runtimeContext(), request, (await params).id);
}
