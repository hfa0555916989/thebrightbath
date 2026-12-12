import { modelToggleHandler } from "@/lib/admin-models-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  return modelToggleHandler(runtimeContext(), request, (await params).id, "POST");
}
export async function PATCH(request: Request, { params }: Params) {
  return modelToggleHandler(runtimeContext(), request, (await params).id, "PATCH");
}
