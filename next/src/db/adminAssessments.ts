import { and, asc, count, desc, eq, gte, ilike, inArray, lt, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { dayStart, monthStart, weekStart } from "./admin";
import type { Page } from "./consultations";
import type { Db } from "./index";
import { assessmentAttempts, assessmentQuestions, assessments, bookChapters, users } from "./schema";
import { addMinutes, zonedDateTime } from "@/lib/time";
import { PhpDate, storageAsset } from "@/views/helpers";

/** What the admin panel reads for assessments, attempts (results) and book chapters. */

// ── Assessments ────────────────────────────────────────────────────────

export interface AssessmentRow {
  id: number;
  slug: string;
  type: string | null;
  name: string;
  description: string | null;
  is_active: boolean;
  icon: string | null;
  image: string | null;
  image_url: string;
  estimated_minutes: number;
  questions_count: number;
  attempts_count: number;
}

const toAssessment = (a: typeof assessments.$inferSelect, questions: number, attempts: number): AssessmentRow => ({
  id: a.id,
  slug: a.slug,
  type: a.type,
  name: a.name,
  description: a.description,
  is_active: a.isActive,
  icon: a.icon,
  image: a.image,
  image_url: storageAsset(a.image),
  estimated_minutes: a.estimatedMinutes,
  questions_count: questions,
  attempts_count: attempts,
});

/** Assessment::withCount(['questions', 'attempts'])->get() */
export async function adminAssessments(db: Db): Promise<AssessmentRow[]> {
  const rows = await db.select().from(assessments).orderBy(asc(assessments.id));
  const q = await db.select({ id: assessmentQuestions.assessmentId, n: count() }).from(assessmentQuestions).groupBy(assessmentQuestions.assessmentId);
  const a = await db.select({ id: assessmentAttempts.assessmentId, n: count() }).from(assessmentAttempts).groupBy(assessmentAttempts.assessmentId);
  const qn = new Map(q.map((r) => [r.id, r.n]));
  const an = new Map(a.map((r) => [r.id, r.n]));
  return rows.map((r) => toAssessment(r, qn.get(r.id) ?? 0, an.get(r.id) ?? 0));
}

export async function adminAssessmentOf(db: Db, id: number): Promise<AssessmentRow | null> {
  const [row] = await db.select().from(assessments).where(eq(assessments.id, id));
  return row ? toAssessment(row, 0, 0) : null;
}

export interface QuestionRow {
  id: number;
  code: string;
  text_ar: string;
  dimension_key: string;
  order: number;
}

/** $assessment->questions()->orderBy('order')->get() */
export async function adminQuestions(db: Db, assessmentId: number): Promise<QuestionRow[]> {
  const rows = await db.select().from(assessmentQuestions).where(eq(assessmentQuestions.assessmentId, assessmentId)).orderBy(asc(assessmentQuestions.order), asc(assessmentQuestions.id));
  return rows.map((q) => ({ id: q.id, code: q.code, text_ar: q.textAr, dimension_key: q.dimensionKey, order: q.order }));
}

// ── Book chapters ──────────────────────────────────────────────────────

export interface ChapterRow {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  order: number;
  is_free: boolean;
  content_html: string | null;
  cover: string | null;
  cover_url: string;
  is_published: boolean;
}

const toChapter = (c: typeof bookChapters.$inferSelect): ChapterRow => ({
  id: c.id,
  title: c.title,
  slug: c.slug,
  excerpt: c.excerpt,
  order: c.order,
  is_free: c.isFree,
  content_html: c.contentHtml,
  cover: c.cover,
  cover_url: storageAsset(c.cover),
  is_published: c.isPublished,
});

/** BookChapter::ordered()->get() */
export async function adminChapters(db: Db): Promise<ChapterRow[]> {
  return (await db.select().from(bookChapters).orderBy(asc(bookChapters.order), asc(bookChapters.id))).map(toChapter);
}

export async function adminChapterOf(db: Db, id: number): Promise<ChapterRow | null> {
  const [row] = await db.select().from(bookChapters).where(eq(bookChapters.id, id));
  return row ? toChapter(row) : null;
}

// ── Attempts ───────────────────────────────────────────────────────────

/** The filter dropdown of the results page (fixed list, as in the old controller). */
export const ASSESSMENT_TYPES: [string, string][] = [
  ["holland", "اختبار هولاند"],
  ["mbti", "اختبار MBTI"],
  ["mi", "الذكاءات المتعددة"],
  ["work-values", "القيم المهنية"],
  ["career-fit", "الملاءمة المهنية"],
];

export interface AttemptFilters {
  assessment?: string;
  status?: string;
  from_date?: string;
  to_date?: string;
  search?: string;
}

export interface AttemptRow {
  id: number;
  client_name: string;
  client_email: string | null;
  client_phone: string | null;
  has_user: boolean;
  assessment_name: string | null;
  type_code: string | null;
  summary: string | null;
  scores_json: unknown;
  status: string;
  ip_address: string | null;
  counselor_id: number | null;
  counselor_notes: string | null;
  counselor_name: string | null;
  created_at: PhpDate;
}

const counselor = alias(users, "counselor");
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const attemptSelect = {
  a: assessmentAttempts,
  userName: users.name,
  userEmail: users.email,
  userPhone: users.phone,
  userId: users.id,
  counselorName: counselor.name,
};
type AttemptJoined = { a: typeof assessmentAttempts.$inferSelect; userName: string | null; userEmail: string | null; userPhone: string | null; userId: number | null; counselorName: string | null };

/** The model's accessors: client_name / client_email / client_phone / type_code. */
const toAttempt = (r: AttemptJoined): AttemptRow => ({
  id: r.a.id,
  client_name: r.userId ? (r.userName ?? "") : (r.a.guestName ?? "زائر"),
  client_email: r.userId ? r.userEmail : r.a.guestEmail,
  client_phone: r.userId ? r.userPhone : r.a.guestPhone,
  has_user: r.userId !== null,
  assessment_name: r.a.assessmentName,
  type_code: r.a.typeCode ?? r.a.summaryLevel,
  summary: r.a.summary,
  scores_json: r.a.scoresJson,
  status: r.a.status,
  ip_address: r.a.ipAddress,
  counselor_id: r.a.counselorId,
  counselor_notes: r.a.counselorNotes,
  counselor_name: r.counselorName,
  created_at: new PhpDate(r.a.createdAt),
});

const likeEscape = (value: string): string => value.replace(/[\\%_]/g, "\\$&");

function attemptWhere(f: AttemptFilters, withSearch: boolean) {
  const search = f.search?.trim();
  const pattern = withSearch && search ? `%${likeEscape(search)}%` : null;
  return and(
    f.assessment ? eq(assessmentAttempts.assessmentSlug, f.assessment) : undefined,
    f.status ? eq(assessmentAttempts.status, f.status as never) : undefined,
    f.from_date && DATE.test(f.from_date) ? gte(assessmentAttempts.createdAt, zonedDateTime(f.from_date, "00:00:00")) : undefined,
    f.to_date && DATE.test(f.to_date) ? lt(assessmentAttempts.createdAt, addMinutes(zonedDateTime(f.to_date, "00:00:00"), 24 * 60)) : undefined,
    pattern
      ? or(ilike(assessmentAttempts.guestName, pattern), ilike(assessmentAttempts.guestEmail, pattern), ilike(assessmentAttempts.typeCode, pattern), ilike(users.name, pattern), ilike(users.email, pattern))
      : undefined,
  );
}

const STATUSES = ["new", "viewed", "reviewed", "in_progress", "completed"];

const attemptsFrom = (db: Db) =>
  db
    .select(attemptSelect)
    .from(assessmentAttempts)
    .leftJoin(users, eq(users.id, assessmentAttempts.userId))
    .leftJoin(counselor, eq(counselor.id, assessmentAttempts.counselorId));

/** AttemptController::index — newest first, 20 a page. An unknown status value matches nothing. */
export async function attemptsPage(db: Db, filters: AttemptFilters, page: number): Promise<Page<AttemptRow>> {
  const current = Math.max(1, Math.floor(page) || 1);
  const bad = filters.status && !STATUSES.includes(filters.status);
  const where = attemptWhere(filters, true);
  const [{ total } = { total: 0 }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(assessmentAttempts)
    .leftJoin(users, eq(users.id, assessmentAttempts.userId))
    .where(bad ? sql`false` : where);
  const rows = bad
    ? []
    : await attemptsFrom(db)
        .where(where)
        .orderBy(desc(assessmentAttempts.createdAt), desc(assessmentAttempts.id))
        .limit(20)
        .offset((current - 1) * 20);
  return { items: rows.map(toAttempt), page: current, lastPage: Math.max(1, Math.ceil(total / 20)), total };
}

/** The CSV export applies every filter except the text search (as the old export did). */
export async function attemptsForExport(db: Db, filters: AttemptFilters): Promise<AttemptRow[]> {
  if (filters.status && !STATUSES.includes(filters.status)) return [];
  const rows = await attemptsFrom(db).where(attemptWhere(filters, false)).orderBy(desc(assessmentAttempts.createdAt), desc(assessmentAttempts.id));
  return rows.map(toAttempt);
}

export interface AttemptStats {
  total: number;
  today: number;
  this_week: number;
  this_month: number;
  new: number;
  reviewed: number;
}

export async function attemptStats(db: Db, now: Date): Promise<AttemptStats> {
  const at = assessmentAttempts.createdAt;
  const week = weekStart(now);
  const [r] = await db
    .select({
      total: sql<number>`count(*)::int`,
      today: sql<number>`count(*) filter (where ${at} >= ${dayStart(now)} and ${at} < ${dayStart(now, 1)})::int`,
      week: sql<number>`count(*) filter (where ${at} >= ${week} and ${at} < ${addMinutes(week, 7 * 24 * 60)})::int`,
      month: sql<number>`count(*) filter (where ${at} >= ${monthStart(now)} and ${at} < ${monthStart(addMinutes(monthStart(now), 32 * 24 * 60))})::int`,
      open: sql<number>`count(*) filter (where ${inArray(assessmentAttempts.status, ["new", "completed"])})::int`,
      reviewed: sql<number>`count(*) filter (where ${assessmentAttempts.status} = 'reviewed')::int`,
    })
    .from(assessmentAttempts);
  return { total: r?.total ?? 0, today: r?.today ?? 0, this_week: r?.week ?? 0, this_month: r?.month ?? 0, new: r?.open ?? 0, reviewed: r?.reviewed ?? 0 };
}

export async function attemptOf(db: Db, id: number): Promise<AttemptRow | null> {
  const [row] = await attemptsFrom(db).where(eq(assessmentAttempts.id, id));
  return row ? toAttempt(row) : null;
}

/** Counselors and admins offered in the "responsible counselor" dropdown (User::whereIn role). */
export async function counselorOptions(db: Db): Promise<{ id: number; name: string }[]> {
  return db.select({ id: users.id, name: users.name }).from(users).where(inArray(users.role, ["admin", "counselor"])).orderBy(asc(users.id));
}
