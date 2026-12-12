import { and, asc, eq } from "drizzle-orm";
import type { Db } from "./index";
import { contentItems } from "./schema";
import { storageAsset } from "@/views/helpers";

export interface ContentConfig {
  label: string;
  type: string;
  page: string;
}

/** The old controller's `$typeConfig`: the URL segment → what it manages. */
export const CONTENT_CONFIG: Record<string, ContentConfig> = {
  testimonials: { label: "شهادات العملاء", type: "testimonial", page: "home" },
  services: { label: "الخدمات (الرئيسية)", type: "service", page: "home" },
  "service-details": { label: "الخدمات (صفحة خدماتنا)", type: "service_detail", page: "services" },
  stats: { label: "الإحصائيات", type: "stat", page: "home" },
  features: { label: "الميزات (شريط السمات)", type: "feature", page: "home" },
  steps: { label: 'خطوات "كيف يعمل"', type: "step", page: "home" },
  values: { label: "القيم", type: "value", page: "global" },
  goals: { label: "الأهداف الاستراتيجية", type: "goal", page: "global" },
  team: { label: "الفريق", type: "team", page: "about" },
  "about-values": { label: 'قيم صفحة "من نحن"', type: "about_value", page: "about" },
  "process-steps": { label: "خطوات الاستشارات", type: "process_step", page: "consultations" },
};

/** An unknown segment is not an error: it manages `type = <segment>` on the home page. */
export const contentConfig = (type: string): ContentConfig => CONTENT_CONFIG[type] ?? { label: type, type, page: "home" };

export interface ContentRow {
  id: number;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  image: string | null;
  imageUrl: string;
  icon: string | null;
  color: string | null;
  link: string | null;
  isActive: boolean;
  meta: Record<string, unknown> | null;
  /** `$item->getMeta($key, $fallback)` */
  getMeta: <T = unknown>(key: string, fallback?: T) => T;
}

function toRow(row: typeof contentItems.$inferSelect): ContentRow {
  const meta = row.meta && typeof row.meta === "object" && !Array.isArray(row.meta) ? (row.meta as Record<string, unknown>) : null;
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    body: row.body,
    image: row.image,
    imageUrl: storageAsset(row.image),
    icon: row.icon,
    color: row.color,
    link: row.link,
    isActive: row.isActive,
    meta,
    getMeta: <T,>(key: string, fallback?: T) => (meta?.[key] ?? fallback) as T,
  };
}

/** ContentItem::ofType()->forPage()->ordered()->get() — inactive items included */
export async function contentList(db: Db, config: ContentConfig): Promise<ContentRow[]> {
  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, config.type), eq(contentItems.page, config.page)))
    .orderBy(asc(contentItems.order), asc(contentItems.id));
  return rows.map(toRow);
}

/** ContentItem::findOrFail($id): the type segment of the URL plays no part in the lookup */
export async function contentOf(db: Db, id: number): Promise<ContentRow | null> {
  const [row] = await db.select().from(contentItems).where(eq(contentItems.id, id));
  return row ? toRow(row) : null;
}
