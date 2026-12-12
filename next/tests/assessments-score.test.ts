import { describe, expect, it } from "vitest";
import golden from "./fixtures/assessments-golden.json";
import { assessmentOf, calculate, phpInt, questionsOf } from "@/lib/assessments/score";
import { ASSESSMENTS } from "@/lib/assessments/data";

// `assessments-golden.json` was produced by running the old PHP controller's own calculate*Result() on
// random and odd answer sets (see PROGRESS): every case must come out identical here.
interface Case {
  slug: string;
  answers: unknown;
  result: { scores: Record<string, number>; type_code: string; interpretation: Record<string, unknown> };
}
const cases = golden as unknown as Case[];

describe("تصحيح الاختبارات مقابل نتائج PHP", () => {
  it("الحالات المرجعية موجودة لكل الاختبارات", () => {
    expect(cases.length).toBeGreaterThan(200);
    expect(new Set(cases.map((c) => c.slug))).toEqual(new Set(Object.keys(ASSESSMENTS)));
  });

  for (const slug of Object.keys(ASSESSMENTS)) {
    it(`${slug}: الدرجات والرمز والملخص يطابقون PHP في كل الحالات`, () => {
      const mine = cases.filter((c) => c.slug === slug);
      expect(mine.length).toBeGreaterThan(40);
      for (const c of mine) {
        const got = calculate(slug, c.answers);
        expect(got.scores).toEqual(c.result.scores);
        expect(Object.keys(got.scores)).toEqual(Object.keys(c.result.scores)); // الترتيب الداخلي للمفاتيح
        expect(got.type_code).toBe(c.result.type_code);
        expect(got.interpretation.summary).toBe(c.result.interpretation.summary);
      }
    });

    it(`${slug}: التفسير الكامل يطابق PHP في الحالات التي حُفظ فيها`, () => {
      const full = cases.filter((c) => c.slug === slug && Object.keys(c.result.interpretation).length > 1);
      expect(full.length).toBeGreaterThanOrEqual(3);
      for (const c of full) {
        // JSON round trip: PHP wrote it as JSON, undefined/NaN would show up here
        expect(JSON.parse(JSON.stringify(calculate(slug, c.answers).interpretation))).toEqual(c.result.interpretation);
        expect(Object.keys(calculate(slug, c.answers).interpretation)).toEqual(Object.keys(c.result.interpretation));
      }
    });
  }

  it("عدد الأسئلة يطابق الإعداد المعلن لكل اختبار", () => {
    for (const [slug, config] of Object.entries(ASSESSMENTS)) expect(questionsOf(slug).length, slug).toBe(config.questions_count);
  });

  it("assessmentOf: المعروف فقط (وليس خصائص الكائن)", () => {
    expect(assessmentOf("holland")?.name).toBe("اختبار هولاند للميول المهنية");
    expect(assessmentOf("nope")).toBeNull();
    expect(assessmentOf("constructor")).toBeNull();
    expect(assessmentOf("__proto__")).toBeNull();
  });

  it("phpInt يقلّد (int) في PHP", () => {
    expect([phpInt("3.7"), phpInt(" 5"), phpInt("5x"), phpInt("abc"), phpInt("-2"), phpInt("1e1"), phpInt([]), phpInt(["a"]), phpInt(null), phpInt(".5")]).toEqual([3, 5, 5, 0, -2, 10, 0, 1, 0, 0]);
  });
});
