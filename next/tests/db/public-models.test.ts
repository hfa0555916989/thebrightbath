import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { activeModelBySlug, activeModels, incrementViews } from "@/db/publicModels";
import { analysisModels } from "@/db/schema";
import { downloadModelFile } from "@/services/publicModels";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";
import { MemoryStore } from "../helpers/store";
import { eq } from "drizzle-orm";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => resetDb(db));

const sheets = { sheets: [{ title: "ورقة", slug: "w", column_count: 2, merged_cells: [], sections: [], raw_data: [] }] };
const add = (over: Partial<typeof analysisModels.$inferInsert> = {}) =>
  db.insert(analysisModels).values({ name: "نموذج", slug: "m1", data: sheets, filePath: "analysis-models/a.xlsx", originalFileName: "ملف.xlsx", ...over }).returning().then((r) => r[0]!);

describe("نماذج التحليل (العام)", () => {
  it("القائمة: المفعّلة فقط مرتبة بـorder ثم الأحدث", async () => {
    await add({ slug: "b", name: "ب", order: 2 });
    await add({ slug: "a", name: "أ", order: 1 });
    await add({ slug: "off", name: "معطل", isActive: false });
    expect((await activeModels(db)).map((m) => m.slug)).toEqual(["a", "b"]);
  });

  it("النموذج بالـslug: المعطّل أو غير الموجود null، والأوراق تُقرأ من data", async () => {
    await add();
    await add({ slug: "off", isActive: false });
    expect((await activeModelBySlug(db, "m1"))?.sheets[0]?.title).toBe("ورقة");
    expect(await activeModelBySlug(db, "off")).toBeNull();
    expect(await activeModelBySlug(db, "nope")).toBeNull();
    const noData = await add({ slug: "nd", data: null });
    expect((await activeModelBySlug(db, "nd"))?.sheets).toEqual([]);
    expect(noData.id).toBeGreaterThan(0);
  });

  it("المشاهدات تزيد بواحد", async () => {
    const m = await add();
    await incrementViews(db, m.id);
    await incrementViews(db, m.id);
    expect((await db.select().from(analysisModels).where(eq(analysisModels.id, m.id)))[0]?.viewsCount).toBe(2);
  });

  it("التنزيل: يعيد الملف الأصلي بالاسم الأصلي ويزيد العدّاد", async () => {
    const m = await add();
    const store = new MemoryStore();
    await store.put("analysis-models/a.xlsx", new Uint8Array([1, 2, 3]), "application/octet-stream");
    const file = await downloadModelFile(makeCtx(db, { store }), "m1");
    expect(file?.name).toBe("ملف.xlsx");
    expect(Array.from(file!.bytes)).toEqual([1, 2, 3]);
    expect((await db.select().from(analysisModels).where(eq(analysisModels.id, m.id)))[0]?.downloadsCount).toBe(1);
  });

  it("التنزيل: 404 لمعطّل أو بلا ملف أو ملف مفقود، بلا زيادة في العدّاد", async () => {
    const store = new MemoryStore();
    const ctx = makeCtx(db, { store });
    await add({ slug: "off", isActive: false });
    await add({ slug: "nofile", filePath: null });
    const gone = await add({ slug: "gone", filePath: "analysis-models/missing.xlsx" });
    expect(await downloadModelFile(ctx, "off")).toBeNull();
    expect(await downloadModelFile(ctx, "nofile")).toBeNull();
    expect(await downloadModelFile(ctx, "gone")).toBeNull();
    expect(await downloadModelFile(ctx, "unknown")).toBeNull();
    expect((await db.select().from(analysisModels).where(eq(analysisModels.id, gone.id)))[0]?.downloadsCount).toBe(0);
  });
});
