import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { canTakePayments, getNeoleapSettings, isConfigured, saveNeoleapSettings } from "@/db/paymentSettings";
import { paymentSettings } from "@/db/schema";
import { decryptSecret, encryptSecret, parseKey } from "@/lib/crypto/secret";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void>;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

const KEY = randomBytes(32);
const full = {
  tranportalId: "TP-001",
  tranportalPassword: "p@ss-word",
  resourceKey: "0123456789abcdef0123456789abcdef",
  endpointUrl: "https://bank.example/hosted",
};

describe("إعدادات نيوليب المشفرة", () => {
  it("لا يوجد صف قبل الحفظ", async () => {
    expect(await getNeoleapSettings(db, KEY)).toBeNull();
    expect(canTakePayments(null)).toBe(false);
  });

  it("كلمة المرور والمفتاح لا يُخزنان نصًّا صريحًا ويعودان مفكوكين", async () => {
    await saveNeoleapSettings(db, full, KEY);

    const raw = (await db.select().from(paymentSettings))[0]!;
    expect(raw.tranportalPassword).not.toContain("p@ss-word");
    expect(raw.resourceKey).not.toContain("0123456789abcdef");
    expect(raw.tranportalPassword).toMatch(/^v1:/);

    expect(await getNeoleapSettings(db, KEY)).toMatchObject(full);
  });

  it("ترك حقل سري فارغًا يُبقي القيمة المخزنة", async () => {
    await saveNeoleapSettings(db, full, KEY);
    await saveNeoleapSettings(db, { tranportalId: "TP-002", tranportalPassword: "", resourceKey: undefined }, KEY);

    expect(await getNeoleapSettings(db, KEY)).toMatchObject({ ...full, tranportalId: "TP-002" });
  });

  it("المفتاح الخاطئ يفشل صراحةً بدل إرجاع قيمة فارغة", async () => {
    await saveNeoleapSettings(db, full, KEY);
    await expect(getNeoleapSettings(db, randomBytes(32))).rejects.toThrow();
  });

  it("isConfigured يتطلب المعرّف وكلمة المرور والمفتاح ورابط البوابة", async () => {
    await saveNeoleapSettings(db, { ...full, endpointUrl: null }, KEY);
    expect(isConfigured(await getNeoleapSettings(db, KEY))).toBe(false);

    await saveNeoleapSettings(db, { endpointUrl: full.endpointUrl }, KEY);
    expect(isConfigured(await getNeoleapSettings(db, KEY))).toBe(true);
  });

  it("الإعدادات مكتملة لكن غير مفعّلة: تُحمَّل لمعالجة النتائج لكنها لا تقبل دفعًا جديدًا", async () => {
    await saveNeoleapSettings(db, full, KEY);
    const settings = await getNeoleapSettings(db, KEY);

    expect(settings).not.toBeNull();
    expect(canTakePayments(settings)).toBe(false);

    await saveNeoleapSettings(db, { isActive: true }, KEY);
    expect(canTakePayments(await getNeoleapSettings(db, KEY))).toBe(true);
  });

  it("الحفظ المتكرر يحدّث الصف نفسه", async () => {
    await saveNeoleapSettings(db, full, KEY);
    await saveNeoleapSettings(db, { isSandbox: false }, KEY);

    const count = await db.execute<{ n: number }>(sql`select count(*)::int as n from payment_settings`);
    expect(count.rows[0]!.n).toBe(1);
  });
});

describe("encryptSecret", () => {
  it("رحلة ذهاب وعودة، وكل تشفير مختلف عن الآخر", () => {
    const a = encryptSecret("سر", KEY);
    expect(decryptSecret(a, KEY)).toBe("سر");
    expect(encryptSecret("سر", KEY)).not.toBe(a);
  });

  it("التعديل أو الصيغة الغريبة ترفض", () => {
    const blob = encryptSecret("x", KEY);
    const parts = blob.split(":");
    expect(() => decryptSecret([parts[0], parts[1], parts[2], Buffer.from("zz").toString("base64")].join(":"), KEY)).toThrow();
    expect(() => decryptSecret("plain-text", KEY)).toThrow();
  });

  it("المفتاح يجب أن يكون 32 بايت base64", () => {
    expect(() => parseKey(undefined)).toThrow(/APP_ENCRYPTION_KEY/);
    expect(() => parseKey("c2hvcnQ=")).toThrow();
    expect(parseKey(randomBytes(32).toString("base64"))).toHaveLength(32);
  });
});
