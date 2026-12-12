import { NextResponse } from "next/server";
import { assessmentResourceHandler } from "@/lib/admin-assessments-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

// The old resource exposed only index/create/store/edit/update: no show page.
export async function GET() {
  return new NextResponse("Not Found", { status: 404 });
}
export async function POST(request: Request, { params }: Params) {
  return assessmentResourceHandler(runtimeContext(), request, (await params).id, "POST");
}
export async function PUT(request: Request, { params }: Params) {
  return assessmentResourceHandler(runtimeContext(), request, (await params).id, "PUT");
}
