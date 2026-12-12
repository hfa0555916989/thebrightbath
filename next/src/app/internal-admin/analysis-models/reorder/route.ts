import { modelReorderHandler } from "@/lib/admin-models-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return modelReorderHandler(runtimeContext(), request);
}
