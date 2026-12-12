import { and, count, desc, eq, lt, or, sql } from "drizzle-orm";
import { consultantView, clientBookings, toBookingView, type BookingView, type Page } from "./consultations";
import type { Db } from "./index";
import { assessmentAttempts, bookings, consultants, payments, users } from "./schema";
import { dateInZone } from "@/lib/time";
import { PhpDate } from "@/views/helpers";

/** The client's own pages (ClientController): their results, sessions, invoices and profile. */

export interface AttemptView {
  id: number;
  user_id: number | null;
  assessment_name: string | null;
  assessment_slug: string | null;
  type_code: string | null;
  summary: string | null;
  scores_json: Record<string, number> | null;
  answers_json: unknown[] | null;
  created_at: PhpDate;
}

const PAYMENT_LABELS: Record<string, string> = { pending: "في الانتظار", processing: "قيد المعالجة", completed: "مكتمل", failed: "فشل", refunded: "مسترد", cancelled: "ملغي" };

export interface PaymentView {
  id: number;
  payment_id: string;
  amount: string;
  currency: string;
  status: string;
  status_label: string;
  description: string | null;
  created_at: PhpDate;
  booking: { consultant: { user: { name: string } } } | null;
}

export const toAttemptView = (a: typeof assessmentAttempts.$inferSelect): AttemptView => ({
  id: a.id,
  user_id: a.userId,
  assessment_name: a.assessmentName,
  assessment_slug: a.assessmentSlug,
  type_code: a.typeCode,
  summary: a.summary,
  scores_json: (a.scoresJson as Record<string, number> | null) ?? null,
  answers_json: Array.isArray(a.answersJson) ? a.answersJson : null,
  created_at: new PhpDate(a.createdAt),
});

const pageOf = <T>(items: T[], page: number, total: number): Page<T> => ({ items, page, lastPage: Math.max(1, Math.ceil(total / 10)), total });
const offsetOf = (page: number) => (Math.max(1, Math.floor(page) || 1) - 1) * 10;
const clampPage = (page: number) => Math.max(1, Math.floor(page) || 1);

export async function attemptById(db: Db, id: number): Promise<AttemptView | null> {
  const [row] = await db.select().from(assessmentAttempts).where(eq(assessmentAttempts.id, id));
  return row ? toAttemptView(row) : null;
}

export async function resultsPage(db: Db, userId: number, page: number): Promise<Page<AttemptView>> {
  const where = eq(assessmentAttempts.userId, userId);
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(assessmentAttempts).where(where);
  const rows = await db.select().from(assessmentAttempts).where(where).orderBy(desc(assessmentAttempts.createdAt), desc(assessmentAttempts.id)).limit(10).offset(offsetOf(page));
  return pageOf(rows.map(toAttemptView), clampPage(page), total);
}

const paymentView = (p: typeof payments.$inferSelect, consultantName: string | null): PaymentView => ({
  id: p.id,
  payment_id: p.paymentId,
  amount: p.amount,
  currency: p.currency,
  status: p.status,
  status_label: PAYMENT_LABELS[p.status] ?? p.status,
  description: p.description,
  created_at: new PhpDate(p.createdAt),
  booking: consultantName === null ? null : { consultant: { user: { name: consultantName } } },
});

export async function invoicesPage(db: Db, userId: number, page: number): Promise<Page<PaymentView>> {
  const where = eq(payments.userId, userId);
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(payments).where(where);
  const rows = await db
    .select({ payment: payments, consultantName: users.name })
    .from(payments)
    .leftJoin(bookings, eq(bookings.id, payments.bookingId))
    .leftJoin(consultants, eq(consultants.id, bookings.consultantId))
    .leftJoin(users, eq(users.id, consultants.userId))
    .where(where)
    .orderBy(desc(payments.createdAt), desc(payments.id))
    .limit(10)
    .offset(offsetOf(page));
  return pageOf(rows.map((r) => paymentView(r.payment, r.consultantName)), clampPage(page), total);
}

export interface Dashboard {
  assessments: AttemptView[];
  upcomingBookings: BookingView[];
  recentPayments: PaymentView[];
  stats: { total_assessments: number; total_sessions: number; upcoming_sessions: number; total_spent: number };
}

export async function dashboardFor(db: Db, userId: number, now: Date): Promise<Dashboard> {
  const [recent, { upcoming }, [{ attempts } = { attempts: 0 }], [{ done } = { done: 0 }], [{ spent } = { spent: "0" }], recentPayments] = await Promise.all([
    db.select().from(assessmentAttempts).where(eq(assessmentAttempts.userId, userId)).orderBy(desc(assessmentAttempts.createdAt), desc(assessmentAttempts.id)).limit(5),
    clientBookings(db, userId, now),
    db.select({ attempts: count() }).from(assessmentAttempts).where(eq(assessmentAttempts.userId, userId)),
    db.select({ done: count() }).from(bookings).where(and(eq(bookings.userId, userId), eq(bookings.status, "completed"))),
    db.select({ spent: sql<string>`coalesce(sum(${payments.amount}), 0)::text` }).from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "completed"))),
    db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.createdAt), desc(payments.id)).limit(5),
  ]);
  return {
    assessments: recent.map(toAttemptView),
    upcomingBookings: upcoming.slice(0, 3),
    recentPayments: recentPayments.map((p) => paymentView(p, null)),
    stats: { total_assessments: attempts, total_sessions: done, upcoming_sessions: upcoming.length, total_spent: Number(spent) },
  };
}

/** Booking::past()->paginate(10) with consultants. */
export async function pastBookingsPage(db: Db, userId: number, page: number, now: Date): Promise<Page<BookingView>> {
  const today = dateInZone(now);
  const where = and(eq(bookings.userId, userId), or(lt(bookings.bookingDate, today), eq(bookings.status, "completed")));
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(bookings).where(where);
  const rows = await db
    .select({ booking: bookings, consultant: consultants, userName: users.name })
    .from(bookings)
    .innerJoin(consultants, eq(consultants.id, bookings.consultantId))
    .innerJoin(users, eq(users.id, consultants.userId))
    .where(where)
    .orderBy(desc(bookings.bookingDate), desc(bookings.startTime), desc(bookings.id))
    .limit(10)
    .offset(offsetOf(page));
  return pageOf(rows.map((r) => toBookingView(r.booking, consultantView(r.consultant, r.userName), now)), clampPage(page), total);
}

export interface ProfileUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  created_at: PhpDate;
  updated_at: PhpDate;
}

export async function profileOf(db: Db, userId: number): Promise<ProfileUser | null> {
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  return u ? { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, created_at: new PhpDate(u.createdAt), updated_at: new PhpDate(u.updatedAt) } : null;
}
