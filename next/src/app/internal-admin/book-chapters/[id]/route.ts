import { NextResponse } from "next/server";
import { chapterResourceHandler } from "@/lib/admin-assessments-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

// `book-chapters.show` had no controller method (it errored); there is no page here.
export async function GET() {
  return new NextResponse("Not Found", { status: 404 });
}
export async function POST(request: Request, { params }: Params) {
  return chapterResourceHandler(runtimeContext(), request, (await params).id, "POST");
}
export async function PUT(request: Request, { params }: Params) {
  return chapterResourceHandler(runtimeContext(), request, (await params).id, "PUT");
}
export async function DELETE(request: Request, { params }: Params) {
  return chapterResourceHandler(runtimeContext(), request, (await params).id, "DELETE");
}
