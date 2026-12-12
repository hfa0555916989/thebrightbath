import { eq } from "drizzle-orm";
import { decryptSecret, encryptSecret } from "@/lib/crypto/secret";
import type { Db } from "./index";
import { paymentSettings } from "./schema";

export interface NeoleapSettings {
  id: number;
  tranportalId: string | null;
  /** Decrypted */
  tranportalPassword: string | null;
  /** Decrypted */
  resourceKey: string | null;
  endpointUrl: string | null;
  supportEndpointUrl: string | null;
  isActive: boolean;
  isSandbox: boolean;
}

export type NeoleapSettingsInput = Partial<
  Pick<NeoleapSettings, "tranportalId" | "tranportalPassword" | "resourceKey" | "endpointUrl" | "supportEndpointUrl" | "isActive" | "isSandbox">
>;

const blank = (value: string | null | undefined) => value === null || value === undefined || value === "";

/** PaymentSetting::isConfigured() for the neoleap gateway. */
export const isConfigured = (s: NeoleapSettings | null): s is NeoleapSettings =>
  s !== null && !blank(s.tranportalId) && !blank(s.tranportalPassword) && !blank(s.resourceKey) && !blank(s.endpointUrl);

/** Ready to take payments: configured *and* switched on. */
export const canTakePayments = (s: NeoleapSettings | null): boolean => isConfigured(s) && s.isActive;

/**
 * Inactive settings are still loaded: results of payments started before the gateway
 * was switched off must be processed, and admins test before activating.
 */
export async function getNeoleapSettings(db: Db, key: Buffer): Promise<NeoleapSettings | null> {
  const [row] = await db.select().from(paymentSettings).where(eq(paymentSettings.gateway, "neoleap")).limit(1);
  if (!row) return null;

  return {
    id: row.id,
    tranportalId: row.tranportalId,
    tranportalPassword: row.tranportalPassword ? decryptSecret(row.tranportalPassword, key) : null,
    resourceKey: row.resourceKey ? decryptSecret(row.resourceKey, key) : null,
    endpointUrl: row.endpointUrl,
    supportEndpointUrl: row.supportEndpointUrl,
    isActive: row.isActive,
    isSandbox: row.isSandbox,
  };
}

/**
 * Create or update the gateway row. Secrets are encrypted at rest; an omitted or empty
 * secret keeps the stored one, so the admin form never has to show it back.
 */
export async function saveNeoleapSettings(db: Db, input: NeoleapSettingsInput, key: Buffer): Promise<void> {
  const values = {
    ...(input.tranportalId !== undefined && { tranportalId: input.tranportalId }),
    ...(input.endpointUrl !== undefined && { endpointUrl: input.endpointUrl }),
    ...(input.supportEndpointUrl !== undefined && { supportEndpointUrl: input.supportEndpointUrl }),
    ...(input.isActive !== undefined && { isActive: input.isActive }),
    ...(input.isSandbox !== undefined && { isSandbox: input.isSandbox }),
    ...(!blank(input.tranportalPassword) && { tranportalPassword: encryptSecret(input.tranportalPassword!, key) }),
    ...(!blank(input.resourceKey) && { resourceKey: encryptSecret(input.resourceKey!, key) }),
  };

  await db
    .insert(paymentSettings)
    .values({ gateway: "neoleap", ...values })
    .onConflictDoUpdate({ target: paymentSettings.gateway, set: values });
}
