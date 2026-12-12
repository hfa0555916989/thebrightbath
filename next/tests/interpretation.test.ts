import { describe, expect, it } from "vitest";
import { interpretationFor } from "@/lib/client/interpretation";

describe("تفسير النتائج", () => {
  it("هولاند: النمط السائد من أول حرف", () => {
    const r = interpretationFor("holland", "RIA");
    expect(r).toMatchObject({ type: "holland", main_type: { name: "الواقعي (Realistic)" }, summary: "كود هولاند الخاص بك هو: RIA. النمط السائد لديك هو الواقعي (Realistic)." });
    expect(interpretationFor("holland", null)).toMatchObject({ main_type: null, summary: null });
  });

  it("MBTI: نمط معروف وغير معروف", () => {
    expect(interpretationFor("mbti", "INTJ")).toMatchObject({ type_info: { name: "المهندس المعماري" }, summary: "نمط شخصيتك هو: INTJ - المهندس المعماري" });
    expect(interpretationFor("mbti", "XXXX")).toMatchObject({ type_info: { name: "XXXX", description: "نمط شخصيتك فريد." } });
  });

  it("الذكاءات المتعددة: أقوى ثلاثة بأسمائها ويُتجاهل المجهول", () => {
    const r = interpretationFor("mi", "linguistic-bogus-logical");
    expect(r).toMatchObject({ type: "mi", summary: "ذكاءاتك الأقوى هي: الذكاء اللغوي، الذكاء المنطقي-الرياضي" });
    expect(interpretationFor("mi", null)).toMatchObject({ top_intelligences: [], summary: null });
  });

  it("اختبار آخر بلا تفسير", () => {
    expect(interpretationFor("swot", "X")).toBeNull();
    expect(interpretationFor(null, null)).toBeNull();
  });
});
