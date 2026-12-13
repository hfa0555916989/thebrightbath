import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { bookChapters, contactMessages, users } from "@/db/schema";
import { convert, importLegacy, type MysqlLike } from "@/services/legacyImport";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => resetDb(db));

/** A MySQL stand-in: table name → rows, as mysql2 returns them with dateStrings. */
function fakeMysql(tables: Record<string, Record<string, unknown>[]>): MysqlLike {
  return {
    async query(q: string) {
      const show = /^SHOW TABLES LIKE '(\w+)'/.exec(q);
      if (show) return [show[1]! in tables ? [{ t: show[1] }] : [], null];
      const sel = /^SELECT \* FROM `(\w+)`/.exec(q);
      return [tables[sel![1]!] ?? [], null];
    },
  };
}

describe("نقل القاعدة القديمة", () => {
  it("convert: القيم المنطقية والتواريخ بتوقيت الرياض وJSON", () => {
    expect(convert(1, { name: "x", type: "boolean", nullable: true })).toBe(true);
    expect(convert(0, { name: "x", type: "boolean", nullable: true })).toBe(false);
    expect(convert("2026-01-02 10:00:00", { name: "x", type: "timestamp with time zone", nullable: true })).toBe("2026-01-02T10:00:00+03:00");
    expect(convert("2026-01-02 00:00:00", { name: "x", type: "date", nullable: true })).toBe("2026-01-02");
    expect(convert({ a: 1 }, { name: "x", type: "jsonb", nullable: true })).toBe('{"a":1}');
    expect(convert(null, { name: "x", type: "text", nullable: true })).toBeNull();
  });

  it("ينسخ الصفوف بمعرّفاتها ويحرّك التسلسل ويتجاهل الأعمدة المجهولة", async () => {
    const mysql = fakeMysql({
      book_chapters: [
        { id: 7, title: "فصل", slug: "a", is_published: 1, order: 1, legacy_only: "x", created_at: "2026-01-02 10:00:00" },
      ],
      contact_messages: [{ id: 3, name: "س", email: "a@b.co", subject: "ع", message: "م", status: "new", created_at: "2026-01-02 10:00:00" }],
    });
    const report = await importLegacy(db, mysql, { dryRun: false });

    expect(report.find((r) => r.table === "book_chapters")).toMatchObject({ source: 1, copied: 1, skippedColumns: ["legacy_only"] });
    const [chapter] = await db.select().from(bookChapters);
    expect(chapter).toMatchObject({ id: 7, slug: "a", isPublished: true });
    expect(chapter!.createdAt.toISOString()).toBe("2026-01-02T07:00:00.000Z");
    expect((await db.select().from(contactMessages))[0]!.id).toBe(3);

    // the next insert continues after the copied ids
    const [next] = await db.insert(bookChapters).values({ title: "ب", slug: "b" }).returning();
    expect(next!.id).toBe(8);
  });

  it("dry-run لا يكتب شيئًا", async () => {
    const mysql = fakeMysql({ book_chapters: [{ id: 1, title: "ف", slug: "a" }] });
    const report = await importLegacy(db, mysql, { dryRun: true });
    expect(report.find((r) => r.table === "book_chapters")).toMatchObject({ source: 1, copied: 0 });
    expect(await db.select().from(bookChapters)).toHaveLength(0);
  });

  it("الجدول الذي صفوفه صفر في المصدر لا يمسح ما في الهدف", async () => {
    await db.insert(bookChapters).values({ title: "قائم", slug: "keep" });
    await importLegacy(db, fakeMysql({ book_chapters: [] }), { dryRun: false });
    expect(await db.select().from(bookChapters)).toHaveLength(1);
  });

  it("فشل صف يلغي كل شيء", async () => {
    await db.insert(bookChapters).values({ title: "قائم", slug: "keep" });
    const mysql = fakeMysql({ book_chapters: [{ id: 1, title: "ف", slug: "dup" }, { id: 2, title: "ف2", slug: "dup" }] });
    await expect(importLegacy(db, mysql, { dryRun: false })).rejects.toThrow();
    expect((await db.select().from(bookChapters)).map((c) => c.slug)).toEqual(["keep"]);
    void users; void sql;
  });
});
