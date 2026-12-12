import { getDb } from "@/db";
import { sitemapBody, xmlResponse } from "@/lib/sitemap-http";

export const dynamic = "force-dynamic";

export async function GET() {
  return xmlResponse(await sitemapBody("consultations", getDb()));
}
