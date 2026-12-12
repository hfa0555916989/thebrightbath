import { endHandler } from "@/lib/session-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return endHandler(runtimeContext(), request, (await params).id);
}
