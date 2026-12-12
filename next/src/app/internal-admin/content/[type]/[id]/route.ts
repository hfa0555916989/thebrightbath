import { NextResponse } from "next/server";
import { contentResourceHandler } from "@/lib/admin-content-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ type: string; id: string }> };

// there is no show page for a content item
export async function GET() {
  return new NextResponse("Not Found", { status: 404 });
}
export async function POST(request: Request, { params }: Params) {
  const { type, id } = await params;
  return contentResourceHandler(runtimeContext(), request, type, id, "POST");
}
export async function PUT(request: Request, { params }: Params) {
  const { type, id } = await params;
  return contentResourceHandler(runtimeContext(), request, type, id, "PUT");
}
export async function DELETE(request: Request, { params }: Params) {
  const { type, id } = await params;
  return contentResourceHandler(runtimeContext(), request, type, id, "DELETE");
}
