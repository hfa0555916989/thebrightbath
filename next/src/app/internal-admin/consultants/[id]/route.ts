import { NextResponse } from "next/server";
import { consultantResourceHandler } from "@/lib/admin-consultants-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

// The old `consultants.show` pointed at a view that was never written (it errored); there is no page here.
export async function GET() {
  return new NextResponse("Not Found", { status: 404 });
}
export async function POST(request: Request, { params }: Params) {
  return consultantResourceHandler(runtimeContext(), request, (await params).id, "POST");
}
export async function PUT(request: Request, { params }: Params) {
  return consultantResourceHandler(runtimeContext(), request, (await params).id, "PUT");
}
export async function DELETE(request: Request, { params }: Params) {
  return consultantResourceHandler(runtimeContext(), request, (await params).id, "DELETE");
}
