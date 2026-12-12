import { and, asc, eq } from "drizzle-orm";
import type { Db } from "./index";
import { bookChapters } from "./schema";
import { storageAsset } from "@/views/helpers";

export interface ChapterView {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  order: number;
  is_free: boolean;
  content_html: string | null;
  cover_url: string | null;
}

function toChapter(r: typeof bookChapters.$inferSelect): ChapterView {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    order: r.order,
    is_free: r.isFree,
    content_html: r.contentHtml,
    cover_url: r.cover ? storageAsset(r.cover) : null,
  };
}

/** BookChapter::published()->ordered()->get() */
export async function publishedChapters(db: Db): Promise<ChapterView[]> {
  const rows = await db.select().from(bookChapters).where(eq(bookChapters.isPublished, true)).orderBy(asc(bookChapters.order), asc(bookChapters.id));
  return rows.map(toChapter);
}

export async function publishedChapterBySlug(db: Db, slug: string): Promise<ChapterView | null> {
  const [row] = await db.select().from(bookChapters).where(and(eq(bookChapters.slug, slug), eq(bookChapters.isPublished, true))).limit(1);
  return row ? toChapter(row) : null;
}

/** BookChapter::canAccess(): free chapters for everyone; the rest for subscribers and admins */
export function canAccessChapter(chapter: Pick<ChapterView, "is_free">, user: { role: string; has_book_access?: boolean } | null): boolean {
  if (chapter.is_free) return true;
  if (!user) return false;
  return Boolean(user.has_book_access) || user.role === "admin";
}
