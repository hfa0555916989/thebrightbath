import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { analysisModels, bookChapters } from "@/db/schema";
import { sitemapBody } from "@/lib/sitemap-http";
import { createConsultant } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

process.env.APP_URL = "https://thebrightbath.com";
const NOW = new Date("2026-05-01T10:00:00Z");
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);

describe("خرائط الموقع", () => {
  it("الفهرس يشير إلى الخرائط الثلاث بنفس الروابط القديمة", async () => {
    const xml = await sitemapBody("index", db, NOW);
    expect(locs(xml)).toEqual(["https://thebrightbath.com/sitemap-pages.xml", "https://thebrightbath.com/sitemap-assessments.xml", "https://thebrightbath.com/sitemap-consultations.xml"]);
    expect(xml).toContain("<lastmod>2026-05-01T10:00:00+00:00</lastmod>");
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  });

  it("الصفحات الثابتة + الفصول المنشورة + النماذج الفعّالة فقط", async () => {
    await db.insert(bookChapters).values([
      { title: "أ", slug: "published-one", isPublished: true, order: 1, updatedAt: new Date("2026-04-01T00:00:00Z") },
      { title: "ب", slug: "draft", isPublished: false, order: 2 },
    ]);
    await db.insert(analysisModels).values([
      { name: "SWOT", slug: "swot", isActive: true },
      { name: "مخفي", slug: "hidden", isActive: false },
    ]);

    const xml = await sitemapBody("pages", db, NOW);
    const urls = locs(xml);
    expect(urls).toContain("https://thebrightbath.com/");
    expect(urls).toContain("https://thebrightbath.com/privacy");
    expect(urls).toContain("https://thebrightbath.com/library/published-one");
    expect(urls).toContain("https://thebrightbath.com/analysis-models/swot");
    expect(urls.some((u) => u!.includes("draft") || u!.includes("hidden"))).toBe(false);
    expect(xml).toContain("<lastmod>2026-04-01T00:00:00+00:00</lastmod>");
    expect(xml).toContain("<priority>1.0</priority>");
  });

  it("المستشارون الفعّالون فقط", async () => {
    const active = await createConsultant(db);
    await createConsultant(db, { isActive: false });
    const urls = locs(await sitemapBody("consultations", db, NOW));
    expect(urls).toEqual(["https://thebrightbath.com/consultations", `https://thebrightbath.com/consultations/${active.id}`]);
  });

  it("خريطة الاختبارات صفحة واحدة", async () => {
    expect(locs(await sitemapBody("assessments", db, NOW))).toEqual(["https://thebrightbath.com/assessments"]);
  });
});
