import { and, count, desc, eq, gte, ilike, lt, or, sql, sum } from "drizzle-orm";
import { effectiveCommissionRate, platformCommissionRate } from "./commission";
import type { Page } from "./consultations";
import type { Db } from "./index";
import { bookings, consultants, payments, paymentTransactions, users } from "./schema";
import { dateInZone, zonedDateTime } from "@/lib/time";
import { PhpDate } from "@/views/helpers";
import { monthStart } from "./admin";

/** What the admin finance report (FinanceController::index) shows. */

export interface FinanceReport {
  todayRevenue: number;
  monthRevenue: number;
  totalRevenue: number;
  platformEarnings: number;
  commissionRate: number;
  recentPayments: { user_name: string; created_at: PhpDate; status: string; amount: string }[];
  consultantEarnings: { name: string; sessions_count: number; net_earnings: number }[];
}

export async function financeReport(db: Db, now: Date): Promise<FinanceReport> {
  const completed = eq(payments.status, "completed");
  const revenue = async (from: Date | null, to: Date | null = null) => {
    const [r] = await db
      .select({ total: sum(payments.amount) })
      .from(payments)
      .where(and(completed, from ? gte(payments.createdAt, from) : undefined, to ? lt(payments.createdAt, to) : undefined));
    return Number(r?.total ?? 0);
  };

  const today = zonedDateTime(dateInZone(now), "00:00:00");
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const totalRevenue = await revenue(null);
  const commissionRate = await platformCommissionRate(db);

  const recent = await db
    .select({ p: payments, name: users.name })
    .from(payments)
    .innerJoin(users, eq(users.id, payments.userId))
    .orderBy(desc(payments.createdAt), desc(payments.id))
    .limit(10);

  // completed and paid sessions, per consultant: the consultant's net uses their own rate, else the platform's
  const perConsultant = await db
    .select({ id: bookings.consultantId, total: sum(bookings.price), sessions: count(), rate: consultants.commissionRate, name: users.name })
    .from(bookings)
    .innerJoin(consultants, eq(consultants.id, bookings.consultantId))
    .innerJoin(users, eq(users.id, consultants.userId))
    .where(and(eq(bookings.status, "completed"), eq(bookings.paymentStatus, "paid")))
    .groupBy(bookings.consultantId, consultants.commissionRate, users.name)
    .orderBy(bookings.consultantId);

  const consultantEarnings = [];
  for (const row of perConsultant) {
    const rate = await effectiveCommissionRate(db, row.rate);
    consultantEarnings.push({ name: row.name || "مستشار", sessions_count: row.sessions, net_earnings: Number(row.total ?? 0) * (1 - rate / 100) });
  }

  return {
    todayRevenue: await revenue(today, tomorrow),
    monthRevenue: await revenue(monthStart(now), null),
    totalRevenue,
    platformEarnings: totalRevenue * (commissionRate / 100),
    commissionRate,
    recentPayments: recent.map((r) => ({ user_name: r.name, created_at: new PhpDate(r.p.createdAt), status: r.p.status, amount: r.p.amount })),
    consultantEarnings,
  };
}

// ── Transactions ───────────────────────────────────────────────────────

export const TRANSACTION_STATUS_LABELS: Record<string, string> = {
  success: "ناجحة",
  pending: "قيد الانتظار",
  failed: "فاشلة",
  refunded: "مستردة",
};

export interface TransactionView {
  id: number;
  transaction_id: string;
  order_id: string | null;
  amount: string;
  currency: string;
  card_type: string | null;
  card_last_four: string | null;
  payment_method: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  status: string;
  status_label: string;
  created_at: PhpDate;
  refund_status: string | null;
}

const toTransactionView = (t: typeof paymentTransactions.$inferSelect): TransactionView => {
  const refund = t.gatewayResponse?.refund_status;
  return {
    id: t.id,
    transaction_id: t.transactionId,
    order_id: t.orderId,
    amount: t.amount,
    currency: t.currency,
    card_type: t.cardType,
    card_last_four: t.cardLastFour,
    payment_method: t.paymentMethod,
    customer_email: t.customerEmail,
    customer_phone: t.customerPhone,
    status: t.status,
    status_label: TRANSACTION_STATUS_LABELS[t.status] ?? "غير معروف",
    created_at: new PhpDate(t.createdAt),
    refund_status: typeof refund === "string" ? refund : null,
  };
};

const PER_PAGE = 20;
const likeEscape = (value: string): string => value.replace(/[\\%_]/g, "\\$&");

export interface TransactionFilters {
  status?: string;
  search?: string;
  page?: number;
}

/** PaymentTransaction::latest(), filtered by status and by id / order / customer e-mail, 20 a page. */
export async function transactionsPage(db: Db, filters: TransactionFilters): Promise<Page<TransactionView>> {
  const current = Math.max(1, Math.floor(filters.page ?? 1) || 1);
  const search = filters.search?.trim();
  const pattern = search ? `%${likeEscape(search)}%` : null;
  const where = and(
    filters.status ? eq(paymentTransactions.status, filters.status) : undefined,
    pattern ? or(ilike(paymentTransactions.transactionId, pattern), ilike(paymentTransactions.orderId, pattern), ilike(paymentTransactions.customerEmail, pattern)) : undefined,
  );

  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(paymentTransactions).where(where);
  const rows = await db
    .select()
    .from(paymentTransactions)
    .where(where)
    .orderBy(desc(paymentTransactions.createdAt), desc(paymentTransactions.id))
    .limit(PER_PAGE)
    .offset((current - 1) * PER_PAGE);
  return { items: rows.map(toTransactionView), page: current, lastPage: Math.max(1, Math.ceil(total / PER_PAGE)), total };
}

/** The transaction a refund form points at, with the booking it belongs to. */
export async function transactionBookingId(db: Db, transactionId: number): Promise<{ bookingId: number; status: string } | null> {
  const [row] = await db.select({ bookingId: paymentTransactions.bookingId, status: paymentTransactions.status }).from(paymentTransactions).where(eq(paymentTransactions.id, transactionId));
  return row ?? null;
}

export interface PaymentStats {
  total: number;
  successful: number;
  pending: number;
  failed: number;
  total_amount: string;
}

export async function paymentStats(db: Db): Promise<PaymentStats> {
  const [r] = await db
    .select({
      total: count(),
      successful: sql<number>`count(*) filter (where ${paymentTransactions.status} = 'success')::int`,
      pending: sql<number>`count(*) filter (where ${paymentTransactions.status} = 'pending')::int`,
      failed: sql<number>`count(*) filter (where ${paymentTransactions.status} = 'failed')::int`,
      amount: sql<string>`coalesce(sum(${paymentTransactions.amount}) filter (where ${paymentTransactions.status} = 'success'), 0)::text`,
    })
    .from(paymentTransactions);
  return { total: r?.total ?? 0, successful: r?.successful ?? 0, pending: r?.pending ?? 0, failed: r?.failed ?? 0, total_amount: r?.amount ?? "0" };
}

export async function recentTransactions(db: Db, limit = 10): Promise<TransactionView[]> {
  const rows = await db.select().from(paymentTransactions).orderBy(desc(paymentTransactions.createdAt), desc(paymentTransactions.id)).limit(limit);
  return rows.map(toTransactionView);
}

