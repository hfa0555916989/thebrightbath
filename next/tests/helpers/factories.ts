import type { Db } from "@/db";
import { bookings, consultants, consultantSchedules, users } from "@/db/schema";

let counter = 0;
const next = () => ++counter;

export async function createUser(db: Db, over: Partial<typeof users.$inferInsert> = {}) {
  const n = next();
  const [row] = await db
    .insert(users)
    .values({ name: `User ${n}`, email: `user${n}@example.test`, password: "hash", ...over })
    .returning();
  return row!;
}

export async function createConsultant(db: Db, over: Partial<typeof consultants.$inferInsert> = {}) {
  const user = await createUser(db, { role: "counselor" });
  const [row] = await db
    .insert(consultants)
    .values({ userId: user.id, specialization: "Career", specializationAr: "التوجيه المهني", ...over })
    .returning();
  return { ...row!, user };
}

export const createSchedule = async (db: Db, consultantId: number, over: Partial<typeof consultantSchedules.$inferInsert> = {}) =>
  (
    await db
      .insert(consultantSchedules)
      .values({ consultantId, dayOfWeek: 6, startTime: "09:00", endTime: "17:00", ...over })
      .returning()
  )[0]!;

/** A booking awaiting payment (approved), 115 SAR, Saturday 10 Oct 2026 10:00-10:30. */
export async function createBooking(
  db: Db,
  over: Partial<typeof bookings.$inferInsert> & { consultantId?: number; userId?: number } = {},
) {
  const consultant = over.consultantId ? null : await createConsultant(db);
  const user = over.userId ? null : await createUser(db);
  const [row] = await db
    .insert(bookings)
    .values({
      bookingNumber: `BK-TEST-${next()}`,
      userId: over.userId ?? user!.id,
      consultantId: over.consultantId ?? consultant!.id,
      bookingDate: "2026-10-10",
      startTime: "10:00",
      endTime: "10:30",
      price: "115.00",
      status: "approved",
      ...over,
    })
    .returning();
  return { booking: row!, consultant, user };
}
