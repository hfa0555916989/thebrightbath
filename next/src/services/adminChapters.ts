import { eq } from "drizzle-orm";
import { adminChapterOf } from "@/db/adminAssessments";
import { bookChapters } from "@/db/schema";
import { slugify } from "@/lib/slug";
import { safeOld, type Flash } from "@/views/flash";
import { nowOf, UserFacingError, type Ctx } from "./context";
import { deleteUpload, imageError, storeUpload, type UploadedFile } from "./uploads";

export type Form = Record<string, string | undefined>;

const OLD = ["title", "description", "content", "status", "order", "is_free"];

function parse(form: Form) {
  const errors: Record<string, string> = {};
  const title = (form.title ?? "").trim();
  if (!title) errors.title = "عنوان الفصل مطلوب";
  else if ([...title].length > 255) errors.title = "العنوان طويل جدًا";
  const content = (form.content ?? "").trim();
  if (!content) errors.content = "محتوى الفصل مطلوب";
  const order = (form.order ?? "").trim();
  if (order !== "" && (!/^\d+$/.test(order) || Number(order) < 1)) errors.order = "الترتيب يجب أن يكون رقمًا صحيحًا لا يقل عن 1";
  return { errors, title, content, order: order === "" ? null : Number(order) };
}

/** Validation errors travel as a field map and as one message (these forms only show the top banner). */
const failure = (form: Form, errors: Record<string, string>): Flash => ({
  errors,
  error: Object.values(errors)[0],
  old: safeOld(Object.fromEntries(OLD.map((k) => [k, form[k]]))),
});

// the old controller used `$request->has('is_free')`: a ticked box sends a value, an unticked one nothing
const hasFree = (form: Form): boolean => form.is_free !== undefined;

/** POST {admin}/book-chapters */
export async function createChapter(ctx: Ctx, form: Form, cover: UploadedFile | null): Promise<Flash> {
  const { errors, title, content, order } = parse(form);
  if (cover) {
    const problem = imageError(cover);
    if (problem) errors.cover = problem;
  }
  if (Object.keys(errors).length) return failure(form, errors);

  const coverPath = cover ? await storeUpload(ctx, cover, "chapters") : null;
  const now = nowOf(ctx);
  const base = `${slugify(title)}-${Math.floor(now.getTime() / 1000)}`;
  let slug = base;
  for (let n = 2; (await ctx.db.select({ id: bookChapters.id }).from(bookChapters).where(eq(bookChapters.slug, slug))).length; n++) slug = `${base}-${n}`;

  await ctx.db.insert(bookChapters).values({
    title,
    slug,
    excerpt: (form.description ?? "").trim() || null,
    contentHtml: content,
    order: order ?? 1,
    isFree: hasFree(form),
    isPublished: form.status === "published",
    cover: coverPath,
    createdAt: now,
    updatedAt: now,
  });
  return { success: "تم إضافة الفصل بنجاح" };
}

/** PUT {admin}/book-chapters/{id} */
export async function updateChapter(ctx: Ctx, id: number, form: Form, cover: UploadedFile | null): Promise<Flash> {
  const current = await adminChapterOf(ctx.db, id);
  if (!current) throw new UserFacingError("الفصل غير موجود", 404);
  const { errors, title, content, order } = parse(form);
  if (cover) {
    const problem = imageError(cover);
    if (problem) errors.cover = problem;
  }
  if (Object.keys(errors).length) return failure(form, errors);

  let coverPath = current.cover;
  if (cover) {
    await deleteUpload(ctx, current.cover);
    coverPath = await storeUpload(ctx, cover, "chapters");
  }
  await ctx.db
    .update(bookChapters)
    .set({
      title,
      excerpt: (form.description ?? "").trim() || null,
      contentHtml: content,
      order: order ?? current.order,
      isFree: hasFree(form),
      isPublished: form.status === "published",
      cover: coverPath,
      updatedAt: nowOf(ctx),
    })
    .where(eq(bookChapters.id, id));
  return { success: "تم تحديث الفصل بنجاح" };
}

/** DELETE {admin}/book-chapters/{id} (the cover file stays, as before) */
export async function deleteChapter(ctx: Ctx, id: number): Promise<Flash> {
  const removed = await ctx.db.delete(bookChapters).where(eq(bookChapters.id, id)).returning({ id: bookChapters.id });
  if (!removed.length) throw new UserFacingError("الفصل غير موجود", 404);
  return { success: "تم حذف الفصل بنجاح" };
}
