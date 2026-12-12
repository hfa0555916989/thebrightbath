import { asc, desc, eq, sql } from "drizzle-orm";
import type { Page } from "./consultations";
import type { Db } from "./index";
import { consultants, consultantSchedules, users } from "./schema";
import { storageAsset } from "@/views/helpers";

/** Consultants as the admin panel lists and edits them. */
export interface AdminConsultant {
  id: number;
  photo: string | null;
  photo_url: string;
  specialization: string;
  specialization_ar: string;
  bio: string | null;
  bio_ar: string | null;
  price_per_30_min: string;
  price_per_60_min: string;
  experience_years: number;
  is_active: boolean;
  is_featured: boolean;
  rating: string;
  total_sessions: number;
  bank_name: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  bank_iban: string | null;
  /** null = the default (20) */
  commission_rate: number | null;
  user: { name: string; email: string; phone: string | null };
}

type Row = { c: typeof consultants.$inferSelect; u: typeof users.$inferSelect };

const toAdminConsultant = ({ c, u }: Row): AdminConsultant => ({
  id: c.id,
  photo: c.photo,
  photo_url: storageAsset(c.photo),
  specialization: c.specialization,
  specialization_ar: c.specializationAr,
  bio: c.bio,
  bio_ar: c.bioAr,
  price_per_30_min: c.pricePer30Min,
  price_per_60_min: c.pricePer60Min,
  experience_years: c.experienceYears,
  is_active: c.isActive,
  is_featured: c.isFeatured,
  rating: c.rating,
  total_sessions: c.totalSessions,
  bank_name: c.bankName,
  bank_account_name: c.bankAccountName,
  bank_account_number: c.bankAccountNumber,
  bank_iban: c.bankIban,
  commission_rate: c.commissionRate === null ? null : Number(c.commissionRate),
  user: { name: u.name, email: u.email, phone: u.phone },
});

const PER_PAGE = 10;

/** Consultant::with('user')->latest()->paginate(10) */
export async function adminConsultantsPage(db: Db, page: number): Promise<Page<AdminConsultant>> {
  const current = Math.max(1, Math.floor(page) || 1);
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(consultants);
  const rows = await db
    .select({ c: consultants, u: users })
    .from(consultants)
    .innerJoin(users, eq(users.id, consultants.userId))
    .orderBy(desc(consultants.createdAt), desc(consultants.id))
    .limit(PER_PAGE)
    .offset((current - 1) * PER_PAGE);
  return { items: rows.map(toAdminConsultant), page: current, lastPage: Math.max(1, Math.ceil(total / PER_PAGE)), total };
}

export async function adminConsultantOf(db: Db, id: number): Promise<AdminConsultant | null> {
  const [row] = await db.select({ c: consultants, u: users }).from(consultants).innerJoin(users, eq(users.id, consultants.userId)).where(eq(consultants.id, id));
  return row ? toAdminConsultant(row) : null;
}

export interface DaySchedule {
  is_available: boolean;
  start_time: string;
  end_time: string;
}

/** The saved row of each weekday (0 = Sunday … 6 = Saturday); days without a row are missing. */
export async function schedulesByDay(db: Db, consultantId: number): Promise<Record<number, DaySchedule>> {
  const rows = await db
    .select()
    .from(consultantSchedules)
    .where(eq(consultantSchedules.consultantId, consultantId))
    .orderBy(asc(consultantSchedules.dayOfWeek), asc(consultantSchedules.id));
  const out: Record<number, DaySchedule> = {};
  for (const r of rows) out[r.dayOfWeek] ??= { is_available: r.isAvailable, start_time: r.startTime, end_time: r.endTime };
  return out;
}
