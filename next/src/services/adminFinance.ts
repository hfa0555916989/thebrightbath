import { COMMISSION_SETTING } from "@/db/commission";
import { getNeoleapSettings, isConfigured, saveNeoleapSettings, type NeoleapSettingsInput } from "@/db/paymentSettings";
import { setSettings } from "@/db/siteSettings";
import { safeOld, type Flash } from "@/views/flash";
import type { Ctx } from "./context";

export type Form = Record<string, string | undefined>;

const isNumber = (v: string): boolean => v.trim() !== "" && Number.isFinite(Number(v));

/** FinanceController::updateSettings — the platform-wide commission, used for every consultant without their own rate. */
export async function saveCommissionRate(ctx: Ctx, form: Form): Promise<Flash> {
  const raw = (form.commission_rate ?? "").trim();
  if (!raw) return { errors: { commission_rate: "نسبة العمولة مطلوبة" }, old: safeOld({ commission_rate: form.commission_rate }) };
  if (!isNumber(raw) || Number(raw) < 0 || Number(raw) > 100) return { errors: { commission_rate: "نسبة العمولة يجب أن تكون بين 0 و100" }, old: safeOld({ commission_rate: form.commission_rate }) };

  await setSettings(ctx.db, { [COMMISSION_SETTING]: String(Number(raw)) });
  return { success: "تم تحديث إعدادات العمولة بنجاح" };
}

const httpsUrl = (value: string): boolean => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

const checked = (value: string | undefined): boolean => value === "1" || value === "true" || value === "on";

/**
 * PaymentSettingsController::update. Secrets are only replaced when a new value is typed
 * (they are never sent back to the page); the gateway cannot be switched on before every
 * connection detail is present.
 */
export async function saveGatewaySettings(ctx: Ctx, form: Form): Promise<Flash> {
  const text = (key: string) => (form[key] ?? "").trim();
  const errors: Record<string, string> = {};

  if ([...text("tranportal_id")].length > 100) errors.tranportal_id = "معرّف الطرفية طويل جدًا";
  if ((form.tranportal_password ?? "").length > 255) errors.tranportal_password = "كلمة المرور طويلة جدًا";
  if ((form.resource_key ?? "") !== "" && [...form.resource_key!].length !== 32) errors.resource_key = "مفتاح Resource Key يجب أن يكون 32 حرفًا بالضبط";
  for (const key of ["endpoint_url", "support_endpoint_url"] as const) {
    const v = text(key);
    if (v && (!httpsUrl(v) || v.length > 500)) errors[key] = key === "endpoint_url" ? "رابط البوابة يجب أن يبدأ بـ https://" : "رابط الاسترداد والاستعلام يجب أن يبدأ بـ https://";
  }
  const back = (extra: Flash = {}): Flash => ({ ...extra, old: safeOld({ tranportal_id: form.tranportal_id, endpoint_url: form.endpoint_url, support_endpoint_url: form.support_endpoint_url }) });
  if (Object.keys(errors).length) return back({ errors });

  const current = await getNeoleapSettings(ctx.db, ctx.key);
  const input: NeoleapSettingsInput = {
    tranportalId: text("tranportal_id") || current?.tranportalId || null,
    endpointUrl: text("endpoint_url") || current?.endpointUrl || null,
    supportEndpointUrl: text("support_endpoint_url") || current?.supportEndpointUrl || null,
    isSandbox: checked(form.is_sandbox),
    isActive: checked(form.is_active),
    ...(form.tranportal_password && { tranportalPassword: form.tranportal_password }),
    ...(form.resource_key && { resourceKey: form.resource_key }),
  };

  if (input.isActive) {
    const merged = {
      id: 0,
      tranportalId: input.tranportalId ?? null,
      tranportalPassword: input.tranportalPassword ?? current?.tranportalPassword ?? null,
      resourceKey: input.resourceKey ?? current?.resourceKey ?? null,
      endpointUrl: input.endpointUrl ?? null,
      supportEndpointUrl: input.supportEndpointUrl ?? null,
      isActive: true,
      isSandbox: input.isSandbox ?? true,
    };
    if (!isConfigured(merged)) {
      return back({ error: "لا يمكن تفعيل البوابة قبل إدخال جميع بيانات الربط (Tranportal ID وكلمة المرور وResource Key ورابط البوابة)" });
    }
  }

  await saveNeoleapSettings(ctx.db, input, ctx.key);
  return { success: "تم حفظ إعدادات الدفع بنجاح" };
}
