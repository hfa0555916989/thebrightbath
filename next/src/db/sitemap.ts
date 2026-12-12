import { asc, desc, eq } from "drizzle-orm";
import { route } from "@/lib/routes";
import type { SitemapEntry } from "@/lib/sitemap";
import type { Db } from "./index";
import { analysisModels, bookChapters, consultants } from "./schema";

/** Published chapters and active analysis models (SitemapController::pages); empty if the tables are unreachable. */
export async function contentEntries(db: Db): Promise<SitemapEntry[]> {
  try {
    const chapters = await db.select({ slug: bookChapters.slug, updatedAt: bookChapters.updatedAt }).from(bookChapters).where(eq(bookChapters.isPublished, true)).orderBy(asc(bookChapters.order));
    const models = await db.select({ slug: analysisModels.slug, updatedAt: analysisModels.updatedAt }).from(analysisModels).where(eq(analysisModels.isActive, true)).orderBy(asc(analysisModels.order), desc(analysisModels.createdAt));

    return [
      ...chapters.map((c) => ({ url: route("career-book.show", { slug: c.slug }), priority: "0.6", changefreq: "monthly", lastmod: c.updatedAt })),
      ...models.map((m) => ({ url: route("analysis-models.show", { model: m.slug }), priority: "0.7", changefreq: "monthly", lastmod: m.updatedAt })),
    ];
  } catch {
    return [];
  }
}

export async function consultantEntries(db: Db): Promise<SitemapEntry[]> {
  try {
    const rows = await db.select({ id: consultants.id, updatedAt: consultants.updatedAt }).from(consultants).where(eq(consultants.isActive, true)).orderBy(asc(consultants.id));
    return rows.map((c) => ({ url: route("consultations.show", { consultant: c.id }), priority: "0.8", changefreq: "weekly", lastmod: c.updatedAt }));
  } catch {
    return [];
  }
}
