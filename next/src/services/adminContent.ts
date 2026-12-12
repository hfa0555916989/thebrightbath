import { and, desc, eq } from "drizzle-orm";
import { contentConfig, contentOf, type ContentConfig } from "@/db/adminContent";
import { contentItems } from "@/db/schema";
import type { Flash } from "@/views/flash";
import { nowOf, UserFacingError, type Ctx } from "./context";
import { deleteUpload, storeUpload, type UploadedFile } from "./uploads";

export type Form = Record<string, string | undefined>;

/** Laravel's TrimStrings + ConvertEmptyStringsToNull */
const clean = (value: string | undefined): string | null => {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
};

type Fields = Partial<Pick<typeof contentItems.$inferInsert, "title" | "subtitle" | "body" | "icon" | "color" | "link" | "isActive" | "meta">>;

/**
 * ContentItemController::buildData(). Like the old `array_filter(!== null)`, a blank field is
 * left out, so editing an item cannot clear a text field (only replace it).
 */
export function buildData(form: Form): Fields {
  const data: Fields = {};
  for (const key of ["title", "subtitle", "body", "icon", "color", "link"] as const) {
    const value = clean(form[key]);
    if (value !== null) data[key] = value;
  }
  // `boolean('is_active', true)`: absent → true; "0", "false", "off", "no", "" → false
  const active = form.is_active;
  data.isActive = active === undefined ? true : !["0", "false", "off", "no", ""].includes(active.trim().toLowerCase());

  const meta: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(form)) {
    if (!key.startsWith("meta_") || raw === undefined) continue;
    const value = clean(raw);
    // a multi-line value is a list: trimmed, blank lines (and "0") dropped
    meta[key.slice(5)] = value !== null && value.includes("\n") ? value.split("\n").map((line) => line.trim()).filter((line) => line !== "" && line !== "0") : value;
  }
  if (Object.keys(meta).length) data.meta = meta;
  return data;
}

/** The new item's position: one past the last of its type on its page. */
async function nextOrder(ctx: Ctx, config: ContentConfig): Promise<number> {
  const [last] = await ctx.db
    .select({ order: contentItems.order })
    .from(contentItems)
    .where(and(eq(contentItems.type, config.type), eq(contentItems.page, config.page)))
    .orderBy(desc(contentItems.order))
    .limit(1);
  return (last?.order ?? 0) + 1;
}

/** An uploaded file wins over the pasted URL; neither leaves the image alone. */
async function imageOf(ctx: Ctx, form: Form, file: UploadedFile | null, current: string | null): Promise<{ image?: string }> {
  if (file) {
    await deleteUpload(ctx, current);
    return { image: await storeUpload(ctx, file, "content") };
  }
  const url = clean(form.image_url);
  return url ? { image: url } : {};
}

/** POST {admin}/content/{type} */
export async function createContent(ctx: Ctx, type: string, form: Form, file: UploadedFile | null): Promise<Flash> {
  const config = contentConfig(type);
  const now = nowOf(ctx);
  await ctx.db.insert(contentItems).values({
    ...buildData(form),
    ...(await imageOf(ctx, form, file, null)),
    type: config.type,
    page: config.page,
    order: await nextOrder(ctx, config),
    createdAt: now,
    updatedAt: now,
  });
  return { success: "تم إضافة العنصر بنجاح." };
}

/** PUT {admin}/content/{type}/{id} (the item is looked up by id alone, as before) */
export async function updateContent(ctx: Ctx, id: number, form: Form, file: UploadedFile | null): Promise<Flash> {
  const item = await contentOf(ctx.db, id);
  if (!item) throw new UserFacingError("العنصر غير موجود", 404);
  await ctx.db
    .update(contentItems)
    .set({ ...buildData(form), ...(await imageOf(ctx, form, file, item.image)), updatedAt: nowOf(ctx) })
    .where(eq(contentItems.id, id));
  return { success: "تم تحديث العنصر بنجاح." };
}

/** DELETE {admin}/content/{type}/{id} */
export async function deleteContent(ctx: Ctx, id: number): Promise<Flash> {
  const item = await contentOf(ctx.db, id);
  if (!item) throw new UserFacingError("العنصر غير موجود", 404);
  await deleteUpload(ctx, item.image);
  await ctx.db.delete(contentItems).where(eq(contentItems.id, id));
  return { success: "تم حذف العنصر بنجاح." };
}

/** PATCH {admin}/content/{type}/{id}/toggle */
export async function toggleContent(ctx: Ctx, id: number): Promise<Flash> {
  const item = await contentOf(ctx.db, id);
  if (!item) throw new UserFacingError("العنصر غير موجود", 404);
  await ctx.db.update(contentItems).set({ isActive: !item.isActive, updatedAt: nowOf(ctx) }).where(eq(contentItems.id, id));
  return { success: item.isActive ? "تم تعطيل العنصر." : "تم تفعيل العنصر." };
}

/** POST {admin}/content/{type}/reorder: `ids` in their new order (any id, whatever its type) */
export async function reorderContent(ctx: Ctx, ids: unknown): Promise<void> {
  if (!Array.isArray(ids)) return;
  const now = nowOf(ctx);
  for (const [position, id] of ids.entries()) {
    const key = Number(id);
    if (!Number.isInteger(key)) continue;
    await ctx.db.update(contentItems).set({ order: position + 1, updatedAt: now }).where(eq(contentItems.id, key));
  }
}

