import { NextResponse } from "next/server";
import { siteSettingsHandler } from "@/lib/admin-content-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";

// write-only section (PUT); reading it answers 405 like the old route table
export async function GET() {
  return new NextResponse("Method Not Allowed", { status: 405 });
}
export async function POST(request: Request) {
  return siteSettingsHandler(runtimeContext(), request, "contact-page", "POST");
}
export async function PUT(request: Request) {
  return siteSettingsHandler(runtimeContext(), request, "contact-page", "PUT");
}
