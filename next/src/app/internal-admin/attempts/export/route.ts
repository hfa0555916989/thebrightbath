import { attemptsExportHandler } from "@/lib/admin-assessments-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return attemptsExportHandler(runtimeContext(), request);
}
