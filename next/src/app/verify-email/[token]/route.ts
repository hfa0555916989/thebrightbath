import { respond } from "@/lib/auth/http";
import { confirmEmail } from "@/services/auth";
import { runtimeContext } from "@/services/runtime";

/** GET /verify-email/{token} */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return respond(request, await confirmEmail(runtimeContext(), token));
}
