import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { assessments, contentItems, siteSettings } from "@/db/schema";
import { createTestDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb())); // migrations only: no reset
afterAll(() => close());

describe("المحتوى الافتراضي (من seeders لارافيل)", () => {
  it("الإعدادات والمحتوى والاختبارات موجودة بالأعداد نفسها", async () => {
    expect(await db.select().from(siteSettings)).toHaveLength(65);
    expect(await db.select().from(contentItems)).toHaveLength(44);
    const a = await db.select().from(assessments);
    expect(a.map((x) => x.slug).sort()).toEqual(["career-fit", "holland", "mbti", "multiple-intelligences", "work-values"]);
    expect((a.find((x) => x.slug === "holland")!.configJson as { dimensions: Record<string, string> }).dimensions.R).toBe("واقعي");
  });

  it("قيم محددة: ألوان وهاتف ومحتوى بميتا ونصوص عربية سليمة", async () => {
    const [color] = await db.select().from(siteSettings).where(sql`${siteSettings.key} = 'color_primary'`);
    expect(color).toMatchObject({ value: "#1F3A63", group: "visual", type: "color" });
    const [phone] = await db.select().from(siteSettings).where(sql`${siteSettings.key} = 'phone'`);
    expect(phone!.value).toBe("+966 54 349 4316");
    const goals = await db.select().from(contentItems).where(sql`${contentItems.type} = 'goal'`);
    expect(goals).toHaveLength(5);
    expect(goals.every((g) => Array.isArray((g.meta as { sub_goals?: unknown })?.sub_goals))).toBe(true);
    const services = await db.select().from(contentItems).where(sql`${contentItems.type} = 'service'`).orderBy(contentItems.order);
    expect(services.map((s) => s.link)).toEqual(["assessments.index", "consultations.index", "contact"]);
    expect(services.every((s) => s.isActive)).toBe(true);
  });
});
