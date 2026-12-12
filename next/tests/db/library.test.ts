import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { canAccessChapter, publishedChapterBySlug, publishedChapters } from "@/db/library";
import { bookChapters } from "@/db/schema";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => resetDb(db));

const add = (over: Partial<typeof bookChapters.$inferInsert>) => db.insert(bookChapters).values({ title: "فصل", slug: "c", isPublished: true, ...over }).returning().then((r) => r[0]!);

describe("المكتبة", () => {
  it("الفصول المنشورة فقط مرتبة بـorder", async () => {
    await add({ slug: "b", order: 2 });
    await add({ slug: "a", order: 1 });
    await add({ slug: "draft", order: 0, isPublished: false });
    expect((await publishedChapters(db)).map((c) => c.slug)).toEqual(["a", "b"]);
  });

  it("الفصل بالـslug: غير المنشور أو المجهول null، والغلاف رابط كامل", async () => {
    await add({ slug: "a", cover: "uploads/book/x.png" });
    await add({ slug: "draft", isPublished: false });
    expect((await publishedChapterBySlug(db, "a"))?.cover_url).toBe("/uploads/book/x.png");
    expect(await publishedChapterBySlug(db, "draft")).toBeNull();
    expect(await publishedChapterBySlug(db, "zzz")).toBeNull();
  });

  it("الوصول: المجاني للجميع، والمدفوع للمشترك والأدمن فقط", () => {
    const free = { is_free: true };
    const paid = { is_free: false };
    expect(canAccessChapter(free, null)).toBe(true);
    expect(canAccessChapter(paid, null)).toBe(false);
    expect(canAccessChapter(paid, { role: "client" })).toBe(false);
    expect(canAccessChapter(paid, { role: "client", has_book_access: false })).toBe(false);
    expect(canAccessChapter(paid, { role: "client", has_book_access: true })).toBe(true);
    expect(canAccessChapter(paid, { role: "admin" })).toBe(true);
    expect(canAccessChapter(paid, { role: "counselor" })).toBe(false);
  });
});
