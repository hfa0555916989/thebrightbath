import { cancelHandler } from "@/lib/booking-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  return cancelHandler(runtimeContext(), request, (await params).id);
}

/** The old form sent POST with _method=DELETE; a real DELETE does the same. */
export async function DELETE(request: Request, { params }: Params) {
  return cancelHandler(runtimeContext(), request, (await params).id);
}
