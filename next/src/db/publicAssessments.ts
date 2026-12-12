import { inArray } from "drizzle-orm";
import type { Db } from "./index";
import { assessments } from "./schema";

/** The photos set per assessment from the admin panel, keyed by slug (none when the table is unavailable). */
export async function assessmentImages(db: Db, slugs: string[]): Promise<Record<string, string | null>> {
  try {
    const rows = await db.select({ slug: assessments.slug, image: assessments.image }).from(assessments).where(inArray(assessments.slug, slugs));
    return Object.fromEntries(rows.map((r) => [r.slug, r.image]));
  } catch {
    return {};
  }
}
