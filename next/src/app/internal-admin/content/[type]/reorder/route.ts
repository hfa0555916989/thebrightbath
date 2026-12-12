import { contentReorderHandler } from "@/lib/admin-content-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return contentReorderHandler(runtimeContext(), request);
}
