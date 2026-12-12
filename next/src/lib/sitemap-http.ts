import type { Db } from "@/db";
import { consultantEntries, contentEntries } from "@/db/sitemap";
import { route } from "./routes";
import { sitemapIndex, staticPages, urlset } from "./sitemap";

export type SitemapKind = "index" | "pages" | "assessments" | "consultations";

export async function sitemapBody(kind: SitemapKind, db: Db, now: Date = new Date()): Promise<string> {
  switch (kind) {
    case "index":
      return sitemapIndex(now);
    case "pages":
      return urlset([...staticPages(), ...(await contentEntries(db))], now);
    case "assessments":
      return urlset([{ url: route("assessments.index"), priority: "0.9", changefreq: "weekly" }], now);
    case "consultations":
      return urlset([{ url: route("consultations.index"), priority: "0.9", changefreq: "daily" }, ...(await consultantEntries(db))], now);
  }
}

export const xmlResponse = (body: string): Response => new Response(body, { headers: { "content-type": "application/xml; charset=UTF-8" } });
