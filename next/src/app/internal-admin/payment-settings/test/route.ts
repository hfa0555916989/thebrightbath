import { testConnectionHandler } from "@/lib/admin-finance-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return testConnectionHandler(runtimeContext(), request);
}
