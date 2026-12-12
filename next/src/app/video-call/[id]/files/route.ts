import { filesHandler } from "@/lib/session-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return filesHandler(runtimeContext(), request, (await params).id);
}
