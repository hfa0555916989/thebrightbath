import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { assessmentImages } from "@/db/publicAssessments";
import { assessmentAttempts, assessments } from "@/db/schema";
import { signResultToken, verifyResultToken } from "@/lib/assessments/token";
import { attemptResult, submitAssessment } from "@/services/assessments";
import { createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => resetDb(db));

const ctx = () => makeCtx(db, { now: () => new Date("2026-12-12T09:00:00Z") });
const likert = (n: number, value = "3"): [string, string][] => Array.from({ length: n }, (_, i) => [String(i), value]);
const attemptRows = () => db.select().from(assessmentAttempts);

describe("إرسال الاختبارات وحفظ المحاولة", () => {
  it("يحفظ المحاولة بالدرجات والرمز والملخص والحالة completed", async () => {
    const user = await createUser(db);
    const id = await submitAssessment(ctx(), { slug: "holland", answers: likert(42, "5"), userId: user.id, ip: "1.2.3.4", userAgent: "UA" });
    const [row] = await attemptRows();
    expect(row).toMatchObject({ id, userId: user.id, assessmentSlug: "holland", assessmentName: "اختبار هولاند للميول المهنية", status: "completed", ipAddress: "1.2.3.4", userAgent: "UA", typeCode: "RIA" });
    expect(row?.scoresJson).toEqual({ R: 35, I: 35, A: 35, S: 35, E: 35, C: 35 });
    expect(row?.summary).toContain("كود هولاند الخاص بك هو: RIA");
    expect(Array.isArray(row?.answersJson)).toBe(true); // مفاتيح 0..41 بالترتيب: قائمة، كما في PHP
    expect(row?.assessmentId).toBeNull();
  });

  it("إجابات ناقصة أو مفاتيح غريبة تُحفظ ككائن، والقيم الفارغة null", async () => {
    await submitAssessment(ctx(), { slug: "mbti", answers: [["3", "5"], ["x", "1"], ["7", "  "]], userId: null, ip: null, userAgent: null });
    const [row] = await attemptRows();
    expect(row?.answersJson).toEqual({ "3": "5", x: "1", "7": null });
    expect(row?.userId).toBeNull();
  });

  it("مفتاح مكرر: آخر قيمة تغلب (كحقل hidden ثم checkbox)", async () => {
    await submitAssessment(ctx(), { slug: "career-fit", answers: [["0", "0"], ["0", "1"], ["1", "0"]], userId: null, ip: null, userAgent: null });
    const [row] = await attemptRows();
    expect(row?.answersJson).toEqual(["1", "0"]);
    expect((row?.scoresJson as Record<string, number>).S).toBe(1); // السؤال الأول: S
  });

  it("بيانات الضيف تُقصّ ويصير الفارغ null، والطويل يُقتطع إلى 255", async () => {
    await submitAssessment(ctx(), { slug: "mi", answers: likert(40), guest_name: "  سارة ", guest_email: "", guest_phone: undefined, userId: null, ip: null, userAgent: "x".repeat(400) });
    const [row] = await attemptRows();
    expect(row).toMatchObject({ guestName: "سارة", guestEmail: null, guestPhone: null });
    expect(row?.userAgent).toHaveLength(255);
  });

  it("اختبار غير معروف: null ولا يُحفظ شيء", async () => {
    expect(await submitAssessment(ctx(), { slug: "nope", answers: [], userId: null, ip: null, userAgent: null })).toBeNull();
    expect(await submitAssessment(ctx(), { slug: "constructor", answers: [], userId: null, ip: null, userAgent: null })).toBeNull();
    expect(await attemptRows()).toHaveLength(0);
  });

  it("النتيجة تُعاد من المحاولة المحفوظة وتطابق ما حُسب عند الإرسال", async () => {
    const id = (await submitAssessment(ctx(), { slug: "work-values", answers: likert(20, "4").map(([k, v], i) => [k, i === 3 ? "5" : v]), userId: null, ip: null, userAgent: null }))!;
    const result = await attemptResult(ctx(), "work-values", id);
    expect(result?.type_code.split("-")[0]).toBe("autonomy");
    expect(result?.assessment.name).toBe("اختبار القيم المهنية");
    expect(result?.interpretation.summary).toContain("أهم قيمك المهنية");
  });

  it("محاولة اختبار آخر أو غير موجودة: null", async () => {
    const id = (await submitAssessment(ctx(), { slug: "mbti", answers: likert(40), userId: null, ip: null, userAgent: null }))!;
    expect(await attemptResult(ctx(), "holland", id)).toBeNull();
    expect(await attemptResult(ctx(), "mbti", id + 99)).toBeNull();
    expect(await attemptResult(ctx(), "nope", id)).toBeNull();
    await db.delete(assessmentAttempts).where(eq(assessmentAttempts.id, id));
    expect(await attemptResult(ctx(), "mbti", id)).toBeNull();
  });
});

describe("رمز فتح النتيجة (بديل جلسة PHP)", () => {
  const key = Buffer.alloc(32, 9);
  it("يصح للرقم الذي صدر له فقط", () => {
    expect(verifyResultToken(key, signResultToken(key, 42))).toBe(42);
    expect(verifyResultToken(key, signResultToken(key, 42).replace(/^42/, "43"))).toBeNull();
    expect(verifyResultToken(Buffer.alloc(32, 1), signResultToken(key, 42))).toBeNull();
  });
  it("يرفض الفارغ والمشوّه", () => {
    for (const bad of [undefined, "", "42", "42.", "0.abc", `${"9".repeat(12)}.${"a".repeat(64)}`, "-1." + "a".repeat(64), "42." + "z".repeat(64)]) expect(verifyResultToken(key, bad)).toBeNull();
  });
});

describe("صور الاختبارات من لوحة الإدارة", () => {
  it("تُعاد حسب الـslug", async () => {
    await db.insert(assessments).values([
      { slug: "holland", name: "ه", image: "uploads/assessments/h.png" },
      { slug: "mbti", name: "م", image: null },
      { slug: "other", name: "آخر", image: "x.png" },
    ]);
    expect(await assessmentImages(db, ["holland", "mbti", "mi"])).toEqual({ holland: "uploads/assessments/h.png", mbti: null });
  });
});
