import { and, eq, ne } from "drizzle-orm";
import { adminAssessmentOf } from "@/db/adminAssessments";
import { assessmentQuestions, assessments } from "@/db/schema";
import { slugify } from "@/lib/slug";
import { safeOld, type Flash } from "@/views/flash";
import { nowOf, UserFacingError, type Ctx } from "./context";
import { deleteUpload, imageError, storeUpload, type UploadedFile } from "./uploads";

export type Form = Record<string, string | undefined>;

const isInteger = (v: string): boolean => /^-?\d+$/.test(v);
const isBoolean = (v: string): boolean => ["1", "0", "true", "false", "on"].includes(v);
const truthy = (v: string | undefined): boolean => v === "1" || v === "true" || v === "on";

const DEFAULT_CONFIG = {
  scale: { 1: "لا أوافق بشدة", 2: "لا أوافق", 3: "محايد", 4: "أوافق", 5: "أوافق بشدة" },
  dimensions: [],
  interpretations: [],
};

interface Values {
  name: string;
  slug: string;
  type: string | null;
  description: string | null;
  icon: string | null;
  isActive: boolean | undefined;
  estimatedMinutes: number | undefined;
}

/** Shared rules of AssessmentController::store / update (they differ in slug and minutes). */
function parse(form: Form, minMinutes: number, slugRequired: boolean): { values: Values; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const text = (key: string) => (form[key] ?? "").trim();
  const long = (key: string, max: number) => {
    if ([...text(key)].length > max) errors[key] = "النص طويل جدًا";
  };

  const name = text("name");
  if (!name) errors.name = "اسم الاختبار مطلوب";
  long("name", 255);
  if (slugRequired && !text("slug")) errors.slug = "الرابط مطلوب";
  long("slug", 255);
  long("type", 50);
  long("icon", 50);

  const minutes = text("estimated_minutes");
  if (minutes !== "" && (!isInteger(minutes) || Number(minutes) < minMinutes || Number(minutes) > 120)) {
    errors.estimated_minutes = `الوقت المقدر يجب أن يكون رقمًا بين ${minMinutes} و120`;
  }
  const active = text("is_active");
  if (active !== "" && !isBoolean(active)) errors.is_active = "قيمة الحالة غير صحيحة";

  return {
    errors,
    values: {
      name,
      slug: text("slug"),
      type: text("type") || null,
      description: text("description") || null,
      icon: text("icon") || null,
      isActive: active === "" ? undefined : truthy(active),
      estimatedMinutes: minutes === "" ? undefined : Number(minutes),
    },
  };
}

const OLD = ["name", "slug", "type", "description", "estimated_minutes", "icon"];
const failure = (form: Form, errors: Record<string, string>): Flash => ({ errors, old: safeOld(Object.fromEntries(OLD.map((k) => [k, form[k]]))) });

async function slugTaken(ctx: Ctx, slug: string, exceptId?: number): Promise<boolean> {
  const [row] = await ctx.db.select({ id: assessments.id }).from(assessments).where(and(eq(assessments.slug, slug), exceptId ? ne(assessments.id, exceptId) : undefined));
  return Boolean(row);
}

/** POST {admin}/assessments */
export async function createAssessment(ctx: Ctx, form: Form): Promise<Flash> {
  const { values, errors } = parse(form, 5, false);
  const slug = values.slug || slugify(values.name);
  if (!errors.slug && (!slug || (await slugTaken(ctx, slug)))) errors.slug = "الرابط مستخدم مسبقاً";
  if (Object.keys(errors).length) return failure(form, errors);

  const now = nowOf(ctx);
  await ctx.db.insert(assessments).values({
    name: values.name,
    slug,
    description: values.description,
    icon: values.icon,
    configJson: DEFAULT_CONFIG,
    ...(values.isActive !== undefined && { isActive: values.isActive }),
    ...(values.estimatedMinutes !== undefined && { estimatedMinutes: values.estimatedMinutes }),
    createdAt: now,
    updatedAt: now,
  });
  return { success: "تم إنشاء الاختبار بنجاح" };
}

/** PUT {admin}/assessments/{id} */
export async function updateAssessment(ctx: Ctx, id: number, form: Form, image: UploadedFile | null): Promise<Flash> {
  const current = await adminAssessmentOf(ctx.db, id);
  if (!current) throw new UserFacingError("الاختبار غير موجود", 404);

  const { values, errors } = parse(form, 1, true);
  if (!errors.slug && (await slugTaken(ctx, values.slug, id))) errors.slug = "الرابط مستخدم مسبقاً";
  if (image) {
    const problem = imageError(image);
    if (problem) errors.image = problem;
  }
  if (Object.keys(errors).length) return failure(form, errors);

  let imagePath = current.image;
  if (image) {
    await deleteUpload(ctx, current.image);
    imagePath = await storeUpload(ctx, image, "assessments");
  }
  await ctx.db
    .update(assessments)
    .set({
      name: values.name,
      slug: values.slug,
      type: values.type,
      description: values.description,
      icon: values.icon,
      image: imagePath,
      // the old controller forced the checkbox: absent means off
      isActive: truthy(form.is_active),
      ...(values.estimatedMinutes !== undefined && { estimatedMinutes: values.estimatedMinutes }),
      updatedAt: nowOf(ctx),
    })
    .where(eq(assessments.id, id));
  return { success: "تم تحديث الاختبار بنجاح" };
}

/** `questions[3][code]` → [{ code }, …] in index order */
export function nestedQuestions(form: Form): Record<string, string>[] {
  const rows = new Map<number, Record<string, string>>();
  for (const [key, value] of Object.entries(form)) {
    const m = /^questions\[(\d+)\]\[(\w+)\]$/.exec(key);
    if (!m || value === undefined) continue;
    const index = Number(m[1]);
    rows.set(index, { ...rows.get(index), [m[2]!]: value });
  }
  return [...rows.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
}

/** POST {admin}/assessments/{id}/questions — bulk upsert by (assessment, code) */
export async function saveQuestions(ctx: Ctx, assessmentId: number, form: Form): Promise<Flash> {
  if (!(await adminAssessmentOf(ctx.db, assessmentId))) throw new UserFacingError("الاختبار غير موجود", 404);
  const rows = nestedQuestions(form);
  if (!rows.length) return { error: "الأسئلة مطلوبة" };

  for (const [i, q] of rows.entries()) {
    const code = (q.code ?? "").trim();
    const text = (q.text_ar ?? "").trim();
    const dimension = (q.dimension_key ?? "").trim();
    const order = (q.order ?? "").trim();
    if (!code || !text || !dimension) return { error: `بيانات السؤال رقم ${i + 1} غير مكتملة` };
    if ([...code].length > 20 || [...dimension].length > 20) return { error: `بيانات السؤال رقم ${i + 1} طويلة جدًا` };
    if (order !== "" && (!/^\d+$/.test(order))) return { error: `ترتيب السؤال رقم ${i + 1} غير صحيح` };
  }

  const now = nowOf(ctx);
  await ctx.db.transaction(async (tx) => {
    for (const [i, q] of rows.entries()) {
      const order = (q.order ?? "").trim();
      const set = { textAr: q.text_ar!.trim(), dimensionKey: q.dimension_key!.trim(), order: order === "" ? i : Number(order), updatedAt: now };
      await tx
        .insert(assessmentQuestions)
        .values({ assessmentId, code: q.code!.trim(), ...set, createdAt: now })
        .onConflictDoUpdate({ target: [assessmentQuestions.assessmentId, assessmentQuestions.code], set });
    }
  });
  return { success: "تم حفظ الأسئلة بنجاح" };
}

/** DELETE {admin}/assessments/{id}/questions/{question} */
export async function deleteQuestion(ctx: Ctx, assessmentId: number, questionId: number): Promise<Flash> {
  const removed = await ctx.db
    .delete(assessmentQuestions)
    .where(and(eq(assessmentQuestions.id, questionId), eq(assessmentQuestions.assessmentId, assessmentId)))
    .returning({ id: assessmentQuestions.id });
  if (!removed.length) throw new UserFacingError("السؤال غير موجود", 404);
  return { success: "تم حذف السؤال" };
}
