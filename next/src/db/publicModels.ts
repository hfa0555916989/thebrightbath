import { asc, desc, eq, sql, and } from "drizzle-orm";
import type { Db } from "./index";
import { analysisModels } from "./schema";
import type { SheetData } from "@/lib/analysis-excel";

export interface PublicModel {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  filePath: string | null;
  originalFileName: string | null;
  sheets: SheetData[];
}

function toPublic(r: typeof analysisModels.$inferSelect): PublicModel {
  const data = r.data as { sheets?: SheetData[] } | null;
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    icon: r.icon,
    color: r.color,
    filePath: r.filePath,
    originalFileName: r.originalFileName,
    sheets: Array.isArray(data?.sheets) ? data.sheets : [],
  };
}

/** AnalysisModel::active()->ordered()->get() */
export async function activeModels(db: Db): Promise<PublicModel[]> {
  const rows = await db.select().from(analysisModels).where(eq(analysisModels.isActive, true)).orderBy(asc(analysisModels.order), desc(analysisModels.createdAt));
  return rows.map(toPublic);
}

/** route binding by slug + `if (!is_active) abort(404)` */
export async function activeModelBySlug(db: Db, slug: string): Promise<PublicModel | null> {
  const [row] = await db.select().from(analysisModels).where(and(eq(analysisModels.slug, slug), eq(analysisModels.isActive, true))).limit(1);
  return row ? toPublic(row) : null;
}

export async function incrementViews(db: Db, id: number): Promise<void> {
  await db.update(analysisModels).set({ viewsCount: sql`${analysisModels.viewsCount} + 1` }).where(eq(analysisModels.id, id));
}

export async function incrementDownloads(db: Db, id: number): Promise<void> {
  await db.update(analysisModels).set({ downloadsCount: sql`${analysisModels.downloadsCount} + 1` }).where(eq(analysisModels.id, id));
}
