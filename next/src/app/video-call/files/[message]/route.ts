import { downloadHandler } from "@/lib/session-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export async function GET(request: Request, { params }: { params: Promise<{ message: string }> }) {
  return downloadHandler(runtimeContext(), request, (await params).message);
}
