import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, consultants, users } from "@/db/schema";
import type { FetchLike } from "@/lib/neoleap/gateway";
import type { DailyConfig } from "@/lib/daily/client";
import type { Notifier } from "@/lib/notify";
import type { PrivateStore } from "@/lib/storage/private-store";
import type { PublicStore } from "@/lib/storage/public-store";

/** Everything a service needs; tests inject fakes, routes inject the real ones. */
export interface Ctx {
  db: Db;
  notifier: Notifier;
  /** APP_ENCRYPTION_KEY, decoded */
  key: Buffer;
  fetch?: FetchLike;
  /** Daily.co key and URL (DAILY_API_KEY / DAILY_API_URL) */
  daily?: DailyConfig;
  /** Private files (session files): Vercel Blob in production */
  store?: PrivateStore;
  /** Public uploads (photos, images): Vercel Blob in production */
  uploads?: PublicStore;
  now?: () => Date;
  log?: Pick<Console, "error" | "info">;
}

export const nowOf = (ctx: Ctx): Date => (ctx.now ?? (() => new Date()))();

/** An error whose message is meant for the person using the page. */
export class UserFacingError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

export interface BookingParties {
  booking: typeof bookings.$inferSelect;
  client: typeof users.$inferSelect;
  consultant: typeof consultants.$inferSelect;
  consultantUser: typeof users.$inferSelect;
  /** Where booking emails for the consultant go (Consultant::notificationEmail()) */
  consultantEmail: string;
}

export async function loadParties(db: Db, bookingId: number): Promise<BookingParties | null> {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId));
  if (!booking) return null;

  const [client] = await db.select().from(users).where(eq(users.id, booking.userId));
  const [consultant] = await db.select().from(consultants).where(eq(consultants.id, booking.consultantId));
  const [consultantUser] = await db.select().from(users).where(eq(users.id, consultant!.userId));

  return { booking, client: client!, consultant: consultant!, consultantUser: consultantUser!, consultantEmail: consultant!.notificationEmail || consultantUser!.email };
}
