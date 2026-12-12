import { contentToggleHandler } from "@/lib/admin-content-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ type: string; id: string }> };

export async function POST(request: Request, { params }: Params) {
  const { type, id } = await params;
  return contentToggleHandler(runtimeContext(), request, type, id, "POST");
}
export async function PATCH(request: Request, { params }: Params) {
  const { type, id } = await params;
  return contentToggleHandler(runtimeContext(), request, type, id, "PATCH");
}
