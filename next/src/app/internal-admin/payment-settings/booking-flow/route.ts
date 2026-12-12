import { bookingFlowHandler } from "@/lib/admin-finance-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return bookingFlowHandler(runtimeContext(), request);
}
export async function PUT(request: Request) {
  return bookingFlowHandler(runtimeContext(), request);
}
