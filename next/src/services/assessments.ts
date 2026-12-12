import { eq } from "drizzle-orm";
import { assessmentAttempts } from "@/db/schema";
import { assessmentOf, calculate } from "@/lib/assessments/score";
import type { ResultData } from "@/views/public/AssessmentResult";
import { nowOf, type Ctx } from "./context";

export interface SubmitInput {
  slug: string;
  /** `answers[i]` fields in the order they were posted */
  answers: [string, string][];
  guest_name?: string | undefined;
  guest_email?: string | undefined;
  guest_phone?: string | undefined;
  userId: number | null;
  ip: string | null;
  userAgent: string | null;
}

/** Laravel's TrimStrings + ConvertEmptyStringsToNull */
const clean = (value: string | undefined): string | null => {
  const t = (value ?? "").trim();
  return t === "" ? null : t;
};
const cut = (value: string | null, max = 255): string | null => (value === null ? null : value.slice(0, max));

/** a PHP array: a JSON list when its keys are exactly 0..n-1 in order, an object otherwise */
function phpArray(entries: [string, string | null][]): unknown {
  const map = new Map<string, string | null>();
  for (const [k, v] of entries) map.set(k, v); // a repeated key keeps its first position and the last value
  const keys = [...map.keys()];
  return keys.every((k, i) => k === String(i)) ? [...map.values()] : Object.fromEntries(map);
}

/** POST /assessments/{slug}: score, save the attempt and return its id (null: no such assessment) */
export async function submitAssessment(ctx: Ctx, input: SubmitInput): Promise<number | null> {
  const config = assessmentOf(input.slug);
  if (!config) return null;
  const answers = phpArray(input.answers.map(([k, v]) => [k, clean(v)]));
  const result = calculate(input.slug, answers);
  const [row] = await ctx.db
    .insert(assessmentAttempts)
    .values({
      userId: input.userId,
      guestName: cut(clean(input.guest_name)),
      guestEmail: cut(clean(input.guest_email)),
      guestPhone: cut(clean(input.guest_phone)),
      assessmentSlug: input.slug,
      assessmentName: config.name,
      answersJson: answers,
      scoresJson: result.scores,
      typeCode: result.type_code.slice(0, 50),
      summary: result.interpretation.summary,
      status: "completed",
      ipAddress: cut(input.ip),
      userAgent: cut(input.userAgent),
      createdAt: nowOf(ctx),
      updatedAt: nowOf(ctx),
    })
    .returning({ id: assessmentAttempts.id });
  return row?.id ?? null;
}

/** The result of an attempt for `slug`, rebuilt from its saved answers; null when it is not of that assessment. */
export async function attemptResult(ctx: Ctx, slug: string, attemptId: number): Promise<ResultData | null> {
  const config = assessmentOf(slug);
  if (!config) return null;
  const [attempt] = await ctx.db.select().from(assessmentAttempts).where(eq(assessmentAttempts.id, attemptId)).limit(1);
  if (!attempt || attempt.assessmentSlug !== slug) return null;
  const result = calculate(slug, attempt.answersJson);
  return { slug, assessment: { name: config.name }, scores: result.scores, type_code: result.type_code, interpretation: result.interpretation };
}
