import { asc, desc, eq } from "drizzle-orm";
import type { Db } from "./index";
import { analysisModels } from "./schema";
import { PhpDate } from "@/views/helpers";

export interface ModelRow {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  color: string;
  original_file_name: string | null;
  file_path: string | null;
  /** `structure.column_count` / `data.row_count`: neither is ever stored (so the pages show 0, as before) */
  column_count: number;
  row_count: number;
  has_data: boolean;
  is_active: boolean;
  is_featured: boolean;
  views_count: number;
  downloads_count: number;
  created_at: PhpDate;
  created_at_date: Date;
}

const num = (obj: unknown, key: string): number => {
  const v = obj && typeof obj === "object" ? (obj as Record<string, unknown>)[key] : undefined;
  return typeof v === "number" ? v : 0;
};

function toModel(r: typeof analysisModels.$inferSelect): ModelRow {
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description,
    icon: r.icon,
    color: r.color,
    original_file_name: r.originalFileName,
    file_path: r.filePath,
    column_count: num(r.structure, "column_count"),
    row_count: num(r.data, "row_count"),
    has_data: r.data !== null && r.data !== undefined,
    is_active: r.isActive,
    is_featured: r.isFeatured,
    views_count: r.viewsCount,
    downloads_count: r.downloadsCount,
    created_at: new PhpDate(r.createdAt),
    created_at_date: r.createdAt,
  };
}

/** AnalysisModel::ordered(): by `order`, newest first within a position */
export async function adminModels(db: Db): Promise<ModelRow[]> {
  const rows = await db.select().from(analysisModels).orderBy(asc(analysisModels.order), desc(analysisModels.createdAt));
  return rows.map(toModel);
}

export async function adminModelOf(db: Db, id: number): Promise<ModelRow | null> {
  const [row] = await db.select().from(analysisModels).where(eq(analysisModels.id, id));
  return row ? toModel(row) : null;
}
