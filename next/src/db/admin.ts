import { and, count, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { consultantView, toBookingView, type BookingView, type Page } from "./consultations";
import type { Db } from "./index";
import { assessmentAttempts, bookings, consultants, paymentTransactions, users } from "./schema";
import { addMinutes, dateInZone, zonedDateTime } from "@/lib/time";
import { diffForHumans } from "@/views/diff";
import { PhpDate } from "@/views/helpers";

/** What the admin panel reads (DashboardController, Booking/User pages). */

/** AssessmentAttempt::status('completed') also counts the old 'new' value. */
const OPEN_STATUSES = ["new", "completed"] as const;

const DAY = 24 * 60;

/** Start of the day (in the site's time zone) that is `days` days from the day `now` falls in. */
export const dayStart = (now: Date, days = 0): Date => zonedDateTime(dateInZone(addMinutes(now, days * DAY)), "00:00:00");

/**
 * Start of the current week. The old site ran Carbon in Arabic, whose week starts on Saturday.
 * (Assumed from the locale; confirm against production if it ever matters.)
 */
export function weekStart(now: Date): Date {
  const dow = new Date(`${dateInZone(now)}T00:00:00Z`).getUTCDay(); // 0 = Sunday … 6 = Saturday
  const sinceSaturday = (dow + 1) % 7;
  return dayStart(now, -sinceSaturday);
}

export const monthStart = (now: Date): Date => zonedDateTime(`${dateInZone(now).slice(0, 8)}01`, "00:00:00");

export interface DashboardAttempt {
  id: number;
  client_name: string;
  assessment_name: string | null;
  type_code: string | null;
  status: string;
  created_ago: string;
}

export interface AdminDashboard {
  totalAttempts: number;
  todayAttempts: number;
  weekAttempts: number;
  monthAttempts: number;
  newAttempts: number;
  totalUsers: number;
  recentAttempts: DashboardAttempt[];
  assessmentStats: { assessment_name: string | null; count: number }[];
  topCodes: { type_code: string | null; count: number }[];
}

export async function adminDashboard(db: Db, now: Date): Promise<AdminDashboard> {
  const a = assessmentAttempts;
  const since = async (from: Date | null) => {
    const [r] = await db.select({ n: count() }).from(a).where(from ? gte(a.createdAt, from) : undefined);
    return r?.n ?? 0;
  };
  const [{ n: newAttempts } = { n: 0 }] = await db.select({ n: count() }).from(a).where(inArray(a.status, [...OPEN_STATUSES]));
  const [{ n: totalUsers } = { n: 0 }] = await db.select({ n: count() }).from(users).where(eq(users.role, "client"));

  const recent = await db
    .select({ attempt: a, userName: users.name })
    .from(a)
    .leftJoin(users, eq(users.id, a.userId))
    .orderBy(desc(a.createdAt), desc(a.id))
    .limit(10);

  const stats = await db
    .select({ name: a.assessmentName, slug: a.assessmentSlug, n: count() })
    .from(a)
    .groupBy(a.assessmentSlug, a.assessmentName)
    .orderBy(desc(count()), a.assessmentSlug);

  const codes = await db
    .select({ code: a.typeCode, n: count() })
    .from(a)
    .where(eq(a.assessmentSlug, "holland"))
    .groupBy(a.typeCode)
    .orderBy(desc(count()), a.typeCode)
    .limit(5);

  return {
    totalAttempts: await since(null),
    todayAttempts: await since(dayStart(now)),
    weekAttempts: await since(weekStart(now)),
    monthAttempts: await since(monthStart(now)),
    newAttempts,
    totalUsers,
    recentAttempts: recent.map((r) => ({
      id: r.attempt.id,
      client_name: r.userName ?? r.attempt.guestName ?? "زائر",
      assessment_name: r.attempt.assessmentName,
      type_code: r.attempt.typeCode,
      status: r.attempt.status,
      created_ago: diffForHumans(r.attempt.createdAt, now),
    })),
    assessmentStats: stats.map((s) => ({ assessment_name: s.name, count: s.n })),
    topCodes: codes.map((c) => ({ type_code: c.code, count: c.n })),
  };
}

/** Unreviewed results, for the sidebar badge. */
export async function openAttemptCount(db: Db): Promise<number> {
  try {
    const [r] = await db.select({ n: count() }).from(assessmentAttempts).where(inArray(assessmentAttempts.status, [...OPEN_STATUSES]));
    return r?.n ?? 0;
  } catch {
    return 0;
  }
}

// ── Bookings ───────────────────────────────────────────────────────────

export interface AdminBooking extends BookingView {
  user: { name: string; email: string; phone: string | null };
  consultant_notes: string | null;
  consultant_earnings: string;
  admin_earnings: string;
  paid_at: PhpDate | null;
  consultant_email: string | null;
}

const PER_PAGE = 20;

const joined = (db: Db) =>
  db
    .select({ booking: bookings, client: users, consultant: consultants })
    .from(bookings)
    .innerJoin(users, eq(users.id, bookings.userId))
    .innerJoin(consultants, eq(consultants.id, bookings.consultantId));

type Row = { booking: typeof bookings.$inferSelect; client: typeof users.$inferSelect; consultant: typeof consultants.$inferSelect };

async function consultantUsers(db: Db, ids: number[]): Promise<Map<number, { name: string; email: string }>> {
  if (!ids.length) return new Map();
  const rows = await db.select({ id: consultants.id, name: users.name, email: users.email }).from(consultants).innerJoin(users, eq(users.id, consultants.userId)).where(inArray(consultants.id, ids));
  return new Map(rows.map((r) => [r.id, { name: r.name, email: r.email }]));
}

function toAdminBooking(r: Row, owner: { name: string; email: string } | undefined, now: Date): AdminBooking {
  return {
    ...toBookingView(r.booking, consultantView(r.consultant, owner?.name ?? ""), now),
    user: { name: r.client.name, email: r.client.email, phone: r.client.phone },
    consultant_notes: r.booking.consultantNotes,
    consultant_earnings: r.booking.consultantEarnings,
    admin_earnings: r.booking.adminEarnings,
    paid_at: r.booking.paidAt ? new PhpDate(r.booking.paidAt) : null,
    consultant_email: owner?.email ?? null,
  };
}

/** Booking::latest()->paginate(20) */
export async function adminBookingsPage(db: Db, page: number, now: Date): Promise<Page<AdminBooking>> {
  const current = Math.max(1, Math.floor(page) || 1);
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(bookings);
  const rows = await joined(db)
    .orderBy(desc(bookings.createdAt), desc(bookings.id))
    .limit(PER_PAGE)
    .offset((current - 1) * PER_PAGE);
  const owners = await consultantUsers(db, [...new Set(rows.map((r) => r.consultant.id))]);
  return {
    items: rows.map((r) => toAdminBooking(r, owners.get(r.consultant.id), now)),
    page: current,
    lastPage: Math.max(1, Math.ceil(total / PER_PAGE)),
    total,
  };
}

export interface BookingTransaction {
  id: number;
  transaction_id: string;
  status: string;
  amount: string;
  card_type: string | null;
  card_last_four: string | null;
  refund_status: string | null;
}

export async function adminBookingOf(db: Db, id: number, now: Date): Promise<{ booking: AdminBooking; transaction: BookingTransaction | null } | null> {
  const [row] = await joined(db).where(eq(bookings.id, id));
  if (!row) return null;
  const owners = await consultantUsers(db, [row.consultant.id]);

  // latest gateway transaction (paid or refunded): drives the refund button
  const [t] = await db
    .select()
    .from(paymentTransactions)
    .where(and(eq(paymentTransactions.bookingId, id), inArray(paymentTransactions.status, ["success", "refunded"])))
    .orderBy(desc(paymentTransactions.createdAt), desc(paymentTransactions.id))
    .limit(1);
  const refund = t?.gatewayResponse?.refund_status;

  return {
    booking: toAdminBooking(row, owners.get(row.consultant.id), now),
    transaction: t
      ? { id: t.id, transaction_id: t.transactionId, status: t.status, amount: t.amount, card_type: t.cardType, card_last_four: t.cardLastFour, refund_status: typeof refund === "string" ? refund : null }
      : null,
  };
}

// ── Users ──────────────────────────────────────────────────────────────

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: PhpDate;
  created_ago: string;
  attempts_count: number;
}

export interface UsersPage extends Page<AdminUser> {
  today: number;
  week: number;
  month: number;
}

/** User::latest()->paginate(20) plus the counters of the page header. */
export async function adminUsersPage(db: Db, page: number, now: Date): Promise<UsersPage> {
  const current = Math.max(1, Math.floor(page) || 1);
  const since = async (from: Date) => {
    const [r] = await db.select({ n: count() }).from(users).where(gte(users.createdAt, from));
    return r?.n ?? 0;
  };
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(users);
  const rows = await db
    .select({
      user: users,
      attempts: sql<number>`(select count(*)::int from ${assessmentAttempts} where ${assessmentAttempts.userId} = ${users.id})`,
    })
    .from(users)
    .orderBy(desc(users.createdAt), desc(users.id))
    .limit(PER_PAGE)
    .offset((current - 1) * PER_PAGE);

  return {
    items: rows.map((r) => ({
      id: r.user.id,
      name: r.user.name,
      email: r.user.email,
      role: r.user.role,
      created_at: new PhpDate(r.user.createdAt),
      created_ago: diffForHumans(r.user.createdAt, now),
      attempts_count: r.attempts,
    })),
    page: current,
    lastPage: Math.max(1, Math.ceil(total / PER_PAGE)),
    total,
    today: await since(dayStart(now)),
    week: await since(weekStart(now)),
    month: await since(monthStart(now)),
  };
}
