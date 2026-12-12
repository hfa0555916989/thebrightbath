import { effectiveCommissionRate } from "./commission";
import { and, asc, count, desc, eq, gt, sql } from "drizzle-orm";
import { consultantView, toBookingView, type BookingView, type Page } from "./consultations";
import type { Db } from "./index";
import { assessmentAttempts, bookings, consultants, consultantSchedules, users } from "./schema";
import { toAttemptView, type AttemptView } from "./client";
import { dateInZone } from "@/lib/time";
import { diffForHumans } from "@/views/diff";
import { PhpDate } from "@/views/helpers";

/** What the consultant panel (ConsultantController) shows. Everything is scoped to one consultant. */

export interface PanelConsultant {
  id: number;
  user_id: number;
  specialization: string;
  bio: string | null;
  phone: string | null;
  rating: string;
  reviews_count: number;
  notification_email: string | null;
  bank_name: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  bank_iban: string | null;
  /** the rate in force: own, else the platform default */
  commission_rate: string;
  price_per_60_min: string;
  user: { id: number; name: string; email: string };
}

/** The consultant record of a signed-in user; null for users without one (the old site answered 403). */
export async function consultantOfUser(db: Db, userId: number): Promise<PanelConsultant | null> {
  const [row] = await db.select({ c: consultants, u: users }).from(consultants).innerJoin(users, eq(users.id, consultants.userId)).where(eq(consultants.userId, userId));
  if (!row) return null;
  const { c, u } = row;
  return {
    id: c.id,
    user_id: c.userId,
    specialization: c.specialization,
    bio: c.bio,
    phone: u.phone,
    rating: c.rating,
    reviews_count: c.reviewsCount,
    notification_email: c.notificationEmail,
    bank_name: c.bankName,
    bank_account_name: c.bankAccountName,
    bank_account_number: c.bankAccountNumber,
    bank_iban: c.bankIban,
    commission_rate: String(await effectiveCommissionRate(db, c.commissionRate)),
    price_per_60_min: c.pricePer60Min,
    user: { id: u.id, name: u.name, email: u.email },
  };
}

export async function pendingRequestCount(db: Db, consultantId: number): Promise<number> {
  const [r] = await db.select({ n: count() }).from(bookings).where(and(eq(bookings.consultantId, consultantId), eq(bookings.status, "pending_approval")));
  return r?.n ?? 0;
}

export interface ClientBooking extends BookingView {
  user: { name: string; email: string; phone: string | null };
  created_at: PhpDate;
  consultant_earnings: string;
  created_ago: string;
}

const clientBookingRows = (db: Db) =>
  db
    .select({ booking: bookings, client: users, consultant: consultants })
    .from(bookings)
    .innerJoin(users, eq(users.id, bookings.userId))
    .innerJoin(consultants, eq(consultants.id, bookings.consultantId));

type Row = { booking: typeof bookings.$inferSelect; client: typeof users.$inferSelect; consultant: typeof consultants.$inferSelect };

function toClientBooking(r: Row, now: Date): ClientBooking {
  return {
    ...toBookingView(r.booking, consultantView(r.consultant, ""), now),
    user: { name: r.client.name, email: r.client.email, phone: r.client.phone },
    created_at: new PhpDate(r.booking.createdAt),
    created_ago: diffForHumans(r.booking.createdAt, now),
    consultant_earnings: r.booking.consultantEarnings,
  };
}

export interface PanelDashboard {
  todayBookings: ClientBooking[];
  upcomingBookings: ClientBooking[];
  monthlyEarnings: number;
  totalSessions: number;
  pendingRequestsCount: number;
}

export async function panelDashboard(db: Db, consultantId: number, now: Date): Promise<PanelDashboard> {
  const today = dateInZone(now);
  const [year, month] = today.split("-") as [string, string];
  const mine = eq(bookings.consultantId, consultantId);
  const [todayRows, upcomingRows, [earned], [done], pending] = await Promise.all([
    clientBookingRows(db).where(and(mine, eq(bookings.bookingDate, today), eq(bookings.status, "confirmed"))).orderBy(asc(bookings.startTime)),
    clientBookingRows(db).where(and(mine, gt(bookings.bookingDate, today), eq(bookings.status, "confirmed"))).orderBy(asc(bookings.bookingDate), asc(bookings.startTime)).limit(5),
    db
      .select({ total: sql<string>`coalesce(sum(${bookings.consultantEarnings}), 0)::text` })
      .from(bookings)
      .where(and(mine, eq(bookings.status, "completed"), sql`extract(month from ${bookings.bookingDate}) = ${Number(month)}`, sql`extract(year from ${bookings.bookingDate}) = ${Number(year)}`)),
    db.select({ n: count() }).from(bookings).where(and(mine, eq(bookings.status, "completed"))),
    pendingRequestCount(db, consultantId),
  ]);
  return {
    todayBookings: todayRows.map((r) => toClientBooking(r, now)),
    upcomingBookings: upcomingRows.map((r) => toClientBooking(r, now)),
    monthlyEarnings: Number(earned?.total ?? 0),
    totalSessions: done?.n ?? 0,
    pendingRequestsCount: pending,
  };
}

export async function pendingRequests(db: Db, consultantId: number, now: Date): Promise<ClientBooking[]> {
  const rows = await clientBookingRows(db)
    .where(and(eq(bookings.consultantId, consultantId), eq(bookings.status, "pending_approval")))
    .orderBy(asc(bookings.bookingDate), asc(bookings.startTime));
  return rows.map((r) => toClientBooking(r, now));
}

export async function sessionsPage(db: Db, consultantId: number, page: number, now: Date): Promise<Page<ClientBooking>> {
  const current = Math.max(1, Math.floor(page) || 1);
  const where = eq(bookings.consultantId, consultantId);
  const [{ n } = { n: 0 }] = await db.select({ n: count() }).from(bookings).where(where);
  const rows = await clientBookingRows(db).where(where).orderBy(desc(bookings.bookingDate), desc(bookings.startTime), desc(bookings.id)).limit(15).offset((current - 1) * 15);
  return { items: rows.map((r) => toClientBooking(r, now)), page: current, lastPage: Math.max(1, Math.ceil(n / 15)), total: n };
}

export interface ScheduleDay {
  day_of_week: number;
  is_available: boolean;
  start_time: string;
  end_time: string;
}

export async function schedulesOf(db: Db, consultantId: number): Promise<ScheduleDay[]> {
  const rows = await db.select().from(consultantSchedules).where(eq(consultantSchedules.consultantId, consultantId)).orderBy(asc(consultantSchedules.dayOfWeek), asc(consultantSchedules.id));
  return rows.map((s) => ({ day_of_week: s.dayOfWeek, is_available: s.isAvailable, start_time: s.startTime, end_time: s.endTime }));
}

export interface Earnings {
  monthlyData: { month: number; total: number }[];
  totalEarnings: number;
  recentPayments: ClientBooking[];
}

export async function earningsOf(db: Db, consultantId: number, now: Date): Promise<Earnings> {
  const year = Number(dateInZone(now).slice(0, 4));
  const done = and(eq(bookings.consultantId, consultantId), eq(bookings.status, "completed"));
  const [monthly, [total], recent] = await Promise.all([
    db
      .select({ month: sql<number>`extract(month from ${bookings.bookingDate})::int`, total: sql<string>`sum(${bookings.consultantEarnings})::text` })
      .from(bookings)
      .where(and(done, sql`extract(year from ${bookings.bookingDate}) = ${year}`))
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db.select({ total: sql<string>`coalesce(sum(${bookings.consultantEarnings}), 0)::text` }).from(bookings).where(done),
    clientBookingRows(db).where(done).orderBy(desc(bookings.createdAt), desc(bookings.id)).limit(10),
  ]);
  return {
    monthlyData: monthly.map((m) => ({ month: m.month, total: Number(m.total) })),
    totalEarnings: Number(total?.total ?? 0),
    recentPayments: recent.map((r) => toClientBooking(r, now)),
  };
}

/** A booking of this consultant with its client and the client's assessment results (null if it is someone else's). */
export async function clientDetailsOf(db: Db, consultantId: number, bookingId: number, now: Date): Promise<{ booking: ClientBooking; assessmentResults: AttemptView[] } | null> {
  const [row] = await clientBookingRows(db).where(eq(bookings.id, bookingId));
  if (!row || row.booking.consultantId !== consultantId) return null;
  const attempts = await db.select().from(assessmentAttempts).where(eq(assessmentAttempts.userId, row.booking.userId)).orderBy(desc(assessmentAttempts.createdAt), desc(assessmentAttempts.id));
  return { booking: toClientBooking(row, now), assessmentResults: attempts.map(toAttemptView) };
}
