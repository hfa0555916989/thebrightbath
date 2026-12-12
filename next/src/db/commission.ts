import { eq } from "drizzle-orm";
import { DEFAULT_COMMISSION_RATE } from "@/lib/booking/domain";
import type { Db } from "./index";
import { siteSettings } from "./schema";

/** The platform-wide commission (percent), set from the finance settings page; consultants may override it. */
export const COMMISSION_SETTING = "commission_rate";

/** Anything that can run a select: the database or a transaction. */
type Reader = Pick<Db, "select">;

export const parseRate = (raw: string | null | undefined): number | null => {
  const text = (raw ?? "").trim();
  if (text === "") return null;
  const value = Number(text);
  return Number.isFinite(value) && value >= 0 && value <= 100 ? value : null;
};

/** Platform default: the saved setting, else 20. */
export async function platformCommissionRate(db: Reader): Promise<number> {
  const [row] = await db.select({ value: siteSettings.value }).from(siteSettings).where(eq(siteSettings.key, COMMISSION_SETTING));
  return parseRate(row?.value) ?? DEFAULT_COMMISSION_RATE;
}

/** A consultant's own rate wins; otherwise the platform default. */
export async function effectiveCommissionRate(db: Reader, consultantRate: string | number | null | undefined): Promise<number> {
  return consultantRate === null || consultantRate === undefined ? platformCommissionRate(db) : Number(consultantRate);
}
