import { and, asc, desc, eq, gte, inArray, lt, or, sql } from "drizzle-orm";
import { SLOT_HOLDING_STATUSES } from "./bookings";
import type { Db } from "./index";
import { bookings, consultants, consultantSchedules, users } from "./schema";
import { availableSlots, type SlotDay } from "@/lib/booking/slots";
import { canBeCancelled, otherPartyInSession, paymentStatusLabel, statusLabel } from "@/lib/booking/domain";
import { dateInZone } from "@/lib/time";
import { PhpDate, storageAsset, twelveHourOf } from "@/views/helpers";

/** A consultant with the field names the old templates used. */
export interface ConsultantView {
  id: number;
  name: string;
  specialization_ar: string;
  bio_ar: string | null;
  photo: string | null;
  photo_url: string;
  price_per_30_min: string;
  price_per_60_min: string;
  price_per_hour: string;
  experience_years: number;
  total_sessions: number;
  reviews_count: number;
  rating: string;
  is_featured: boolean;
  user: { name: string };
}

export type ConsultantRow = typeof consultants.$inferSelect;

export const consultantView = (c: ConsultantRow, userName: string): ConsultantView => ({
  id: c.id,
  name: userName,
  specialization_ar: c.specializationAr,
  bio_ar: c.bioAr,
  photo: c.photo,
  photo_url: storageAsset(c.photo),
  price_per_30_min: c.pricePer30Min,
  price_per_60_min: c.pricePer60Min,
  price_per_hour: c.pricePer60Min,
  experience_years: c.experienceYears,
  total_sessions: c.totalSessions,
  reviews_count: c.reviewsCount,
  rating: c.rating,
  is_featured: c.isFeatured,
  user: { name: userName },
});

export interface Page<T> {
  items: T[];
  page: number;
  lastPage: number;
  total: number;
}

export const PER_PAGE = 12;

/** Active consultants: featured first, then best rated (paginate(12)). */
export async function listConsultants(db: Db, page: number): Promise<Page<ConsultantView>> {
  const current = Math.max(1, Math.floor(page) || 1);
  const where = eq(consultants.isActive, true);
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(consultants).where(where);

  const rows = await db
    .select({ consultant: consultants, userName: users.name })
    .from(consultants)
    .innerJoin(users, eq(users.id, consultants.userId))
    .where(where)
    .orderBy(desc(consultants.isFeatured), desc(consultants.rating), asc(consultants.id))
    .limit(PER_PAGE)
    .offset((current - 1) * PER_PAGE);

  return {
    items: rows.map((r) => consultantView(r.consultant, r.userName)),
    page: current,
    lastPage: Math.max(1, Math.ceil(total / PER_PAGE)),
    total,
  };
}

/** An active consultant with the slots bookable in the next 30 days; null when missing or inactive (404). */
export async function consultantWithSlots(db: Db, id: number, now: Date): Promise<{ consultant: ConsultantView; availableSlots: SlotDay[] } | null> {
  const [row] = await db
    .select({ consultant: consultants, userName: users.name })
    .from(consultants)
    .innerJoin(users, eq(users.id, consultants.userId))
    .where(and(eq(consultants.id, id), eq(consultants.isActive, true)));
  if (!row) return null;

  const schedules = await db
    .select()
    .from(consultantSchedules)
    .where(and(eq(consultantSchedules.consultantId, id), eq(consultantSchedules.isAvailable, true)))
    .orderBy(asc(consultantSchedules.dayOfWeek), asc(consultantSchedules.startTime));

  const today = dateInZone(now);
  const booked = await db
    .select({ bookingDate: bookings.bookingDate, startTime: bookings.startTime })
    .from(bookings)
    .where(and(eq(bookings.consultantId, id), gte(bookings.bookingDate, today), inArray(bookings.status, [...SLOT_HOLDING_STATUSES])));

  return { consultant: consultantView(row.consultant, row.userName), availableSlots: availableSlots(schedules, booked, now) };
}

export interface BookingView {
  id: number;
  booking_number: string;
  booking_date: PhpDate;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  price: string;
  status: string;
  status_label: string;
  payment_status: string;
  payment_status_label: string;
  formatted_date: string;
  formatted_time: string;
  canBeCancelled: () => boolean;
  otherPartyInSession: (viewerIsConsultant: boolean) => boolean;
  client_notes: string | null;
  user_id: number;
  consultant_id: number;
  consultant: ConsultantView;
}

/** A booking with its consultant, whoever owns it (the caller checks ownership). */
export async function bookingWithConsultant(db: Db, id: number, now: Date = new Date()): Promise<BookingView | null> {
  const [row] = await db
    .select({ booking: bookings, consultant: consultants, userName: users.name })
    .from(bookings)
    .innerJoin(consultants, eq(consultants.id, bookings.consultantId))
    .innerJoin(users, eq(users.id, consultants.userId))
    .where(eq(bookings.id, id));
  return row ? toBookingView(row.booking, consultantView(row.consultant, row.userName), now) : null;
}

export const toBookingView = (b: typeof bookings.$inferSelect, consultant: ConsultantView, now: Date = new Date()): BookingView => ({
  id: b.id,
  booking_number: b.bookingNumber,
  booking_date: new PhpDate(b.bookingDate),
  start_time: b.startTime,
  end_time: b.endTime,
  duration_minutes: b.durationMinutes,
  price: b.price,
  status: b.status,
  status_label: statusLabel(b.status),
  payment_status: b.paymentStatus,
  payment_status_label: paymentStatusLabel(b.paymentStatus),
  formatted_date: b.bookingDate,
  formatted_time: `${twelveHourOf(b.startTime)} - ${twelveHourOf(b.endTime)}`,
  canBeCancelled: () => canBeCancelled(b, now),
  otherPartyInSession: (viewerIsConsultant) => otherPartyInSession(b, viewerIsConsultant, now),
  client_notes: b.clientNotes,
  user_id: b.userId,
  consultant_id: b.consultantId,
  consultant,
});

/** Booking::upcoming() and ::past()->limit(10) of one client, with consultants. */
export async function clientBookings(db: Db, userId: number, now: Date): Promise<{ upcoming: BookingView[]; past: BookingView[] }> {
  const today = dateInZone(now);
  const base = () =>
    db
      .select({ booking: bookings, consultant: consultants, userName: users.name })
      .from(bookings)
      .innerJoin(consultants, eq(consultants.id, bookings.consultantId))
      .innerJoin(users, eq(users.id, consultants.userId));
  const view = (r: { booking: typeof bookings.$inferSelect; consultant: ConsultantRow; userName: string }) => toBookingView(r.booking, consultantView(r.consultant, r.userName), now);

  const upcoming = await base()
    .where(and(eq(bookings.userId, userId), gte(bookings.bookingDate, today), inArray(bookings.status, [...SLOT_HOLDING_STATUSES])))
    .orderBy(asc(bookings.bookingDate), asc(bookings.startTime));

  const past = await base()
    .where(and(eq(bookings.userId, userId), or(lt(bookings.bookingDate, today), eq(bookings.status, "completed"))))
    .orderBy(desc(bookings.bookingDate), desc(bookings.startTime))
    .limit(10);

  return { upcoming: upcoming.map(view), past: past.map(view) };
}
