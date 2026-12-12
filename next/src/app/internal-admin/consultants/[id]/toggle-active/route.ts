import { toggleActiveHandler } from "@/lib/admin-consultants-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  return toggleActiveHandler(runtimeContext(), request, (await params).id);
}
export async function PATCH(request: Request, { params }: Params) {
  return toggleActiveHandler(runtimeContext(), request, (await params).id);
}
