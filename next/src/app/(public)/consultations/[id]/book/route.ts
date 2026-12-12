import { bookHandler } from "@/lib/booking-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return bookHandler(runtimeContext(), request, (await params).id);
}
