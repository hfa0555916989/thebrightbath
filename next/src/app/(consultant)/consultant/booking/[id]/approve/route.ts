import { decisionHandler } from "@/lib/consultant-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return decisionHandler(runtimeContext(), request, "approve", (await params).id);
}
