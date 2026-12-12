import { describe, expect, it } from "vitest";
import vectors from "./fixtures/php-vectors.json";
import { decrypt, decryptTrandata, encrypt, normalize, phpUrlEncode } from "@/lib/neoleap/crypto";

const KEY = "0123456789abcdef0123456789abcdef";

describe("تشفير نيوليب — مطابقة PHP", () => {
  it.each(vectors.crypto)("encrypt يعطي نفس hex الذي يعطيه PHP ($plain)", ({ key, plain, hex }) => {
    expect(encrypt(plain, key)).toBe(hex);
  });

  it.each(vectors.crypto)("decrypt يفك ما شفّره PHP ($plain)", ({ key, plain, hex }) => {
    expect(decrypt(hex, key)).toBe(plain);
  });

  it("phpUrlEncode يطابق urlencode: مسافة إلى + ويشفّر !'()*~", () => {
    expect(phpUrlEncode("a b!'()*~")).toBe("a+b%21%27%28%29%2A%7E");
  });
});

describe("رفض الرسائل غير الموثوقة", () => {
  const trandata = encrypt(JSON.stringify([{ paymentId: "P1", trackId: "T1", result: "CAPTURED" }]), KEY);

  it("مفتاح آخر لا يفك الرسالة", () => {
    expect(decrypt(trandata, "another-key-another-key-another-1")).toBeNull();
    expect(decryptTrandata(trandata, "another-key-another-key-another-1")).toBeNull();
  });

  it.each(["", "   ", "zz", "ABC", "A57A1A74AF17BE8F2C117FDDBFBC524F00"])("نص غير صالح '%s' يرجع null", (bad) => {
    expect(decrypt(bad, KEY)).toBeNull();
  });

  it("رسالة معدّلة بايتًا واحدًا ترجع null أو بيانات غير مطابقة", () => {
    const tampered = trandata.slice(0, -2) + (trandata.endsWith("00") ? "11" : "00");
    expect(decryptTrandata(tampered, KEY)?.result).not.toBe("CAPTURED");
  });

  it("decryptTrandata يطبّع المفاتيح إلى أحرف صغيرة ويفك القائمة المغلّفة", () => {
    expect(decryptTrandata(trandata, KEY)).toEqual({ paymentid: "P1", trackid: "T1", result: "CAPTURED" });
  });
});

describe("normalize", () => {
  it("يتعامل مع قائمة وكائن وقيمة غريبة", () => {
    expect(normalize([{ ErrorText: "x" }])).toEqual({ errortext: "x" });
    expect(normalize({ PaymentID: "1" })).toEqual({ paymentid: "1" });
    expect(normalize([])).toEqual({});
    expect(normalize("text")).toEqual({});
    expect(normalize(null)).toEqual({});
  });
});
