import { and, asc, desc, eq } from "drizzle-orm";
import type { Db } from "./index";
import { analysisModels, contentItems } from "./schema";
import { storageAsset } from "@/views/helpers";

/** A content_items row shaped like the Eloquent model the templates were written for. */
export interface ContentItemView {
  id: number;
  type: string;
  page: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  image: string | null;
  icon: string | null;
  color: string | null;
  link: string | null;
  order: number;
  meta: Record<string, unknown> | null;
  image_url: string;
  getMeta: <T = unknown>(key: string, fallback?: T) => T;
}

type Row = typeof contentItems.$inferSelect;

export function toContentItemView(row: Row): ContentItemView {
  const meta = row.meta && typeof row.meta === "object" && !Array.isArray(row.meta) ? (row.meta as Record<string, unknown>) : null;
  return {
    id: row.id,
    type: row.type,
    page: row.page,
    title: row.title,
    subtitle: row.subtitle,
    body: row.body,
    image: row.image,
    icon: row.icon,
    color: row.color,
    link: row.link,
    order: row.order,
    meta,
    image_url: storageAsset(row.image),
    getMeta: <T,>(key: string, fallback?: T) => (meta?.[key] ?? fallback) as T,
  };
}

/** ContentItem::ofType($type)->forPage($page)->active()->ordered()->get(); [] if the table is unavailable. */
export async function activeContent(db: Db, type: string, page: string): Promise<ContentItemView[]> {
  try {
    const rows = await db
      .select()
      .from(contentItems)
      .where(and(eq(contentItems.type, type), eq(contentItems.page, page), eq(contentItems.isActive, true)))
      .orderBy(asc(contentItems.order), asc(contentItems.id));
    return rows.map(toContentItemView);
  } catch {
    return [];
  }
}

export interface AnalysisModelCard {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  views_count: number;
  downloads_count: number;
}

/** AnalysisModel::active()->featured()->ordered()->take($limit)->get() */
export async function featuredAnalysisModels(db: Db, limit: number): Promise<AnalysisModelCard[]> {
  try {
    const rows = await db
      .select()
      .from(analysisModels)
      .where(and(eq(analysisModels.isActive, true), eq(analysisModels.isFeatured, true)))
      .orderBy(asc(analysisModels.order), desc(analysisModels.createdAt))
      .limit(limit);
    return rows.map((m) => ({
      id: m.id,
      slug: m.slug,
      name: m.name,
      description: m.description,
      icon: m.icon,
      color: m.color,
      views_count: m.viewsCount,
      downloads_count: m.downloadsCount,
    }));
  } catch {
    return [];
  }
}
