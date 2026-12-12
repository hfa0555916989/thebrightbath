import { randomInt } from "node:crypto";
import { desc, eq, inArray } from "drizzle-orm";
import { analyseWorkbook } from "@/lib/analysis-excel";
import { readCsv, readXlsx, SpreadsheetError } from "@/lib/spreadsheet/read";
import { adminModelOf } from "@/db/adminModels";
import { analysisModels } from "@/db/schema";
import { slugify } from "@/lib/slug";
import { safeOld, type Flash } from "@/views/flash";
import { nowOf, UserFacingError, type Ctx } from "./context";
import { extensionOf, type UploadedFile } from "./uploads";

export type Form = Record<string, string | undefined>;

export const MODEL_EXTENSIONS = ["xlsx", "xls", "csv"];
export const MAX_MODEL_BYTES = 10240 * 1024;
const OLD = ["name", "description", "icon", "color"];

const clean = (value: string | undefined): string | null => {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
};
/** `$request->boolean($key, $default)`: absent → default; "1", "true", "on", "yes" → true */
const bool = (value: string | undefined, fallback: boolean): boolean => (value === undefined ? fallback : ["1", "true", "on", "yes"].includes(value.trim().toLowerCase()));

function parseFields(form: Form) {
  const errors: Record<string, string> = {};
  const name = clean(form.name);
  if (!name) errors.name = "اسم النموذج مطلوب";
  else if ([...name].length > 255) errors.name = "اسم النموذج طويل جدًا";
  const icon = clean(form.icon);
  if (icon && [...icon].length > 50) errors.icon = "اسم الأيقونة طويل جدًا";
  const color = clean(form.color);
  if (color && [...color].length > 20) errors.color = "اللون طويل جدًا";
  return { errors, name: name ?? "", description: clean(form.description), icon: icon ?? "fa-file-alt", color: color ?? "#D4AF37" };
}

/** The workbook of an upload, or the message to show beside the file field. */
function workbookOf(file: UploadedFile): { ok: true; value: ReturnType<typeof analyseWorkbook> } | { ok: false; error: string } {
  const ext = extensionOf(file.name);
  if (!MODEL_EXTENSIONS.includes(ext)) return { ok: false, error: "يجب أن يكون الملف من نوع: xlsx, xls, csv" };
  if (file.bytes.byteLength > MAX_MODEL_BYTES) return { ok: false, error: "حجم الملف يجب ألا يتجاوز 10 ميجابايت" };
  if (ext === "xls") return { ok: false, error: "صيغة xls القديمة غير مدعومة، احفظ الملف بصيغة xlsx أو csv وأعد رفعه" };
  try {
    return { ok: true, value: analyseWorkbook(ext === "csv" ? readCsv(file.bytes) : readXlsx(file.bytes)) };
  } catch (error) {
    if (error instanceof SpreadsheetError) return { ok: false, error: error.message };
    throw error;
  }
}

const failure = (form: Form, errors: Record<string, string>): Flash => ({ errors, error: Object.values(errors)[0], old: safeOld(Object.fromEntries(OLD.map((k) => [k, form[k]]))) });

const ALPHANUMERIC = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomName = (): string => Array.from({ length: 40 }, () => ALPHANUMERIC[randomInt(ALPHANUMERIC.length)]).join("");

/** `$file->store('analysis-models', 'private')`: `analysis-models/<40 random>.<ext>` */
async function storeModelFile(ctx: Ctx, file: UploadedFile): Promise<string> {
  if (!ctx.store) throw new Error("No private store configured");
  const path = `analysis-models/${randomName()}.${extensionOf(file.name)}`;
  await ctx.store.put(path, file.bytes, file.type || "application/octet-stream");
  return path;
}

/** POST {admin}/analysis-models */
export async function createModel(ctx: Ctx, form: Form, file: UploadedFile | null): Promise<Flash> {
  const { errors, name, description, icon, color } = parseFields(form);
  let workbook: ReturnType<typeof analyseWorkbook> | null = null;
  if (!file) errors.excel_file = "ملف Excel مطلوب";
  else {
    const parsed = workbookOf(file);
    if (parsed.ok) workbook = parsed.value;
    else errors.excel_file = parsed.error;
  }
  if (Object.keys(errors).length || !file || !workbook) return failure(form, errors);

  // unique slug: Str::slug(name), then name-1, name-2…
  const base = slugify(name);
  let slug = base;
  for (let n = 1; (await ctx.db.select({ id: analysisModels.id }).from(analysisModels).where(eq(analysisModels.slug, slug))).length; n++) slug = `${base}-${n}`;

  const filePath = await storeModelFile(ctx, file);
  const [last] = await ctx.db.select({ order: analysisModels.order }).from(analysisModels).orderBy(desc(analysisModels.order)).limit(1);
  const now = nowOf(ctx);
  await ctx.db.insert(analysisModels).values({
    name,
    slug,
    description,
    icon,
    color,
    originalFileName: file.name,
    filePath,
    structure: workbook.structure,
    data: workbook.data,
    isActive: bool(form.is_active, true),
    isFeatured: bool(form.is_featured, false),
    order: (last?.order ?? 0) + 1,
    createdAt: now,
    updatedAt: now,
  });
  return { success: `تم إنشاء النموذج "${name}" بنجاح!` };
}

/**
 * PUT {admin}/analysis-models/{id}. As before, an unticked "active" box sends nothing and
 * `boolean('is_active', true)` then reads true: deactivating is done with the toggle button.
 */
export async function updateModel(ctx: Ctx, id: number, form: Form, file: UploadedFile | null): Promise<Flash> {
  const current = await adminModelOf(ctx.db, id);
  if (!current) throw new UserFacingError("النموذج غير موجود", 404);
  const { errors, name, description, icon, color } = parseFields(form);
  let workbook: ReturnType<typeof analyseWorkbook> | null = null;
  if (file) {
    const parsed = workbookOf(file);
    if (parsed.ok) workbook = parsed.value;
    else errors.excel_file = parsed.error;
  }
  if (Object.keys(errors).length) return failure(form, errors);

  const set: Partial<typeof analysisModels.$inferInsert> = { name, description, icon, color, isActive: bool(form.is_active, true), isFeatured: bool(form.is_featured, false), updatedAt: nowOf(ctx) };
  if (file && workbook) {
    if (current.file_path) await ctx.store?.delete(current.file_path);
    set.originalFileName = file.name;
    set.filePath = await storeModelFile(ctx, file);
    set.structure = workbook.structure;
    set.data = workbook.data;
  }
  await ctx.db.update(analysisModels).set(set).where(eq(analysisModels.id, id));
  return { success: "تم تحديث النموذج بنجاح!" };
}

/** DELETE {admin}/analysis-models/{id} */
export async function deleteModel(ctx: Ctx, id: number): Promise<Flash> {
  const current = await adminModelOf(ctx.db, id);
  if (!current) throw new UserFacingError("النموذج غير موجود", 404);
  if (current.file_path) await ctx.store?.delete(current.file_path);
  await ctx.db.delete(analysisModels).where(eq(analysisModels.id, id));
  return { success: `تم حذف النموذج "${current.name}" بنجاح!` };
}

/** PATCH {admin}/analysis-models/{id}/toggle-active */
export async function toggleModel(ctx: Ctx, id: number): Promise<Flash> {
  const current = await adminModelOf(ctx.db, id);
  if (!current) throw new UserFacingError("النموذج غير موجود", 404);
  await ctx.db.update(analysisModels).set({ isActive: !current.is_active, updatedAt: nowOf(ctx) }).where(eq(analysisModels.id, id));
  return { success: current.is_active ? "تم إلغاء تفعيل النموذج" : "تم تفعيل النموذج" };
}

/** POST {admin}/analysis-models/reorder — `order`: the ids in their new order, positions from 0; invalid → the errors */
export async function reorderModels(ctx: Ctx, order: unknown): Promise<{ ok: true } | { ok: false; errors: Record<string, string[]> }> {
  if (!Array.isArray(order) || order.length === 0) return { ok: false, errors: { order: ["حقل الترتيب مطلوب"] } };
  const ids = order.map((v) => (typeof v === "number" ? v : typeof v === "string" && /^-?\d+$/.test(v.trim()) ? Number(v) : NaN));
  const errors: Record<string, string[]> = {};
  ids.forEach((id, i) => {
    if (!Number.isInteger(id)) errors[`order.${i}`] = ["معرّف غير صالح"];
  });
  if (!Object.keys(errors).length) {
    const found = new Set((await ctx.db.select({ id: analysisModels.id }).from(analysisModels).where(inArray(analysisModels.id, ids))).map((r) => r.id));
    ids.forEach((id, i) => {
      if (!found.has(id)) errors[`order.${i}`] = ["النموذج غير موجود"];
    });
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  const now = nowOf(ctx);
  for (const [position, id] of ids.entries()) await ctx.db.update(analysisModels).set({ order: position, updatedAt: now }).where(eq(analysisModels.id, id));
  return { ok: true };
}
