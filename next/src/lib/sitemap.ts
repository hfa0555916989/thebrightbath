import { route } from "./routes";

export interface SitemapEntry {
  url: string;
  priority: string;
  changefreq: string;
  lastmod?: Date;
}

const escapeXml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

/** Carbon's toW3cString(): 2026-05-01T10:00:00+00:00 */
export const w3c = (date: Date): string => date.toISOString().replace(/\.\d{3}Z$/, "+00:00");

export function sitemapIndex(now: Date): string {
  const items = (["sitemap.pages", "sitemap.assessments", "sitemap.consultations"] as const)
    .map((name) => `  <sitemap>\n    <loc>${escapeXml(route(name))}</loc>\n    <lastmod>${w3c(now)}</lastmod>\n  </sitemap>\n`)
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}</sitemapindex>`;
}

export function urlset(entries: SitemapEntry[], now: Date): string {
  const items = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.url)}</loc>\n    <lastmod>${w3c(e.lastmod ?? now)}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>\n`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}</urlset>`;
}

export const staticPages = (): SitemapEntry[] => [
  { url: route("home"), priority: "1.0", changefreq: "daily" },
  { url: route("about"), priority: "0.8", changefreq: "monthly" },
  { url: route("vision-mission"), priority: "0.7", changefreq: "monthly" },
  { url: route("strategic-goals"), priority: "0.7", changefreq: "monthly" },
  { url: route("values"), priority: "0.7", changefreq: "monthly" },
  { url: route("services"), priority: "0.8", changefreq: "weekly" },
  { url: route("career-book.index"), priority: "0.8", changefreq: "weekly" },
  { url: route("analysis-models.index"), priority: "0.8", changefreq: "weekly" },
  { url: route("contact"), priority: "0.6", changefreq: "monthly" },
  { url: route("terms"), priority: "0.3", changefreq: "yearly" },
  { url: route("privacy"), priority: "0.3", changefreq: "yearly" },
];
