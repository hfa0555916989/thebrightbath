import { questionDeleteHandler } from "@/lib/admin-assessments-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string; question: string }> };

export async function POST(request: Request, { params }: Params) {
  const { id, question } = await params;
  return questionDeleteHandler(runtimeContext(), request, id, question, "POST");
}
export async function DELETE(request: Request, { params }: Params) {
  const { id, question } = await params;
  return questionDeleteHandler(runtimeContext(), request, id, question, "DELETE");
}
