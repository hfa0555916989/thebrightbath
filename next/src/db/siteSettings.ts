import { eq } from "drizzle-orm";
import type { Db } from "./index";
import { siteSettings } from "./schema";

export async function getSetting(db: Db, key: string, fallback = ""): Promise<string> {
  const [row] = await db.select({ value: siteSettings.value }).from(siteSettings).where(eq(siteSettings.key, key));
  return row?.value ?? fallback;
}

export async function setSettings(db: Db, values: Record<string, string | null>): Promise<void> {
  for (const [key, value] of Object.entries(values)) {
    await db.insert(siteSettings).values({ key, value }).onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
  }
}
