import { NextResponse } from "next/server";
import { questionsStoreHandler } from "@/lib/admin-assessments-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

// The old `assessments.questions` page pointed at a view that was never written (it errored); there is no page here.
export async function GET() {
  return new NextResponse("Not Found", { status: 404 });
}
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return questionsStoreHandler(runtimeContext(), request, (await params).id);
}
