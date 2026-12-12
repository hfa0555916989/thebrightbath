import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ASSESSMENTS } from "@/lib/assessments/data";
import { assessmentOf, calculate, questionsOf } from "@/lib/assessments/score";
import { buildView, type ViewUser } from "@/views/context";
import { AssessmentResult, type ResultData } from "@/views/public/AssessmentResult";
import { AssessmentShow } from "@/views/public/AssessmentShow";
import { AssessmentsIndex } from "@/views/public/AssessmentsIndex";

const member: ViewUser = { id: 1, name: "م", email: "a@x.test", role: "client" };
const view = (user: ViewUser = member) => buildView({}, user, {}, "/");
const clean = (html: string) => expect(html.replace(/<script[\s\S]*?<\/script>/g, "")).not.toMatch(/undefined|\bNaN\b|\[object|TODO\(blade\)/);
const noop = async () => {};

const showHtml = (slug: string) => {
  const c = assessmentOf(slug)!;
  return renderToStaticMarkup(<AssessmentShow view={view()} assessment={{ slug, name: c.name, description: c.description, duration: c.duration }} questions={questionsOf(slug) as unknown as Record<string, string | undefined>[]} action={noop} />);
};
const resultOf = (slug: string, answers: Record<string, string>): ResultData => {
  const r = calculate(slug, answers);
  return { slug, assessment: { name: assessmentOf(slug)!.name }, scores: r.scores, type_code: r.type_code, interpretation: r.interpretation };
};
const html = (r: ResultData | null) => renderToStaticMarkup(<AssessmentResult view={view()} result={r} />);

describe("صفحة الاختبارات", () => {
  it("الزائر يرى شريط تسجيل الدخول وروابط الدخول، والمسجّل روابط الاختبارات", () => {
    const guest = renderToStaticMarkup(<AssessmentsIndex view={view(null)} dbImages={{}} />);
    clean(guest);
    expect(guest).toContain("للوصول إلى الاختبارات، يجب تسجيل الدخول أولاً");
    expect(guest).not.toContain('href="/assessments/holland"');
    const user = renderToStaticMarkup(<AssessmentsIndex view={view()} dbImages={{ holland: "uploads/assessments/h.png", mbti: null }} />);
    expect(user).not.toContain("للوصول إلى الاختبارات، يجب تسجيل الدخول أولاً");
    for (const slug of Object.keys(ASSESSMENTS)) expect(user).toContain(`href="/assessments/${slug}"`);
    expect(user).toContain("/uploads/assessments/h.png");
    expect(user).toContain("images.unsplash.com"); // الصور الافتراضية للبقية
    expect(user).toContain("application/ld+json");
  });
});

describe("صفحة الاختبار", () => {
  it("هولاند: 42 سؤالًا × 5 خيارات مطلوبة، وبلا تحديد مسبق", () => {
    const h = showHtml("holland");
    clean(h);
    expect(h).toContain("اختبار هولاند للميول المهنية");
    expect((h.match(/name="answers\[\d+\]"/g) ?? []).length).toBe(42 * 5);
    expect((h.match(/ required/g) ?? []).length).toBe(42 * 5);
    expect(h).not.toContain('checked=""');
    expect(h).toContain("أوافق بشدة");
    expect(h).toContain('const slug          = "holland"');
    expect(h).toContain("const totalQuestions = 42");
  });

  it("الملاءمة المهنية: hidden=0 ثم checkbox=1 لكل عبارة", () => {
    const h = showHtml("career-fit");
    expect((h.match(/type="hidden" name="answers\[\d+\]" value="0"/g) ?? []).length).toBe(42);
    expect((h.match(/type="checkbox"[^>]*name="answers\[\d+\]" value="1"/g) ?? []).length).toBe(42);
    expect(h).toContain("ضع علامة ✓ على العبارات التي تنطبق عليك فقط");
  });

  it("القيم المهنية: 20 بطاقة، والقيمة 3 محددة مسبقًا، وشريط التقدم 100%", () => {
    const h = showHtml("work-values");
    expect((h.match(/type="radio"/g) ?? []).length).toBe(20 * 5);
    expect((h.match(/checked=""/g) ?? []).length).toBe(20);
    expect(h).toContain("width:100%");
    expect(h).toContain("الأمان الوظيفي");
  });
});

describe("صفحة النتيجة", () => {
  const all = (v: string) => Object.fromEntries(Array.from({ length: 42 }, (_, i) => [String(i), v]));

  it("لا نتيجة: رسالة والعودة للاختبارات", () => {
    const h = html(null);
    clean(h);
    expect(h).toContain("لا توجد نتيجة");
    expect(h).toContain('href="/assessments"');
  });

  it("هولاند: الرمز والأنماط الستة والوظائف المقترحة", () => {
    const h = html(resultOf("holland", all("5")));
    clean(h);
    expect(h).toContain("RIA");
    expect(h).toContain("الواقعي (Realistic)");
    expect(h).toContain("width:100%"); // 35/35
    expect(h).toContain("الوظائف المقترحة لنمط الواقعي (Realistic)");
    expect(h).toContain('href="/assessments/holland"'); // إعادة الاختبار
    expect(h).toContain("wa.me/966543494316?text=");
    expect(h).toContain("complete_assessment");
  });

  it("MBTI: أربعة أزواج بنسب ووصف النمط", () => {
    const h = html(resultOf("mbti", { "0": "5", "1": "1" }));
    clean(h);
    expect(h).toContain("الانفتاح (E)");
    expect(h).toContain("وصف نمط شخصيتك");
    expect(h).toContain("width:83%"); // E=5 مقابل I=1: 5/6 = 83%
    expect(h).toContain("width:17%");
    expect(h).toContain("width:50%"); // أزواج بلا درجات
  });

  it("الذكاءات: ثمانية بطاقات وأقوى ثلاثة", () => {
    const h = html(resultOf("mi", Object.fromEntries(Array.from({ length: 40 }, (_, i) => [String(i), i < 5 ? "5" : "1"]))));
    clean(h);
    expect((h.match(/الذكاء /g) ?? []).length).toBeGreaterThanOrEqual(8);
    expect(h).toContain("أقوى ذكاءاتك");
    expect(h).toContain("ring-2 ring-brand-gold");
  });

  it("الملاءمة المهنية: النمط السائد ووظائفه", () => {
    const h = html(resultOf("career-fit", { "0": "1", "2": "1" }));
    clean(h);
    expect(h).toContain("الوظائف المقترحة —");
    expect(h).toContain("نمطك المهني");
  });

  it("القيم المهنية: أهم خمس وتوزيع الفئات مع (الأقوى) و x.x/5", () => {
    const h = html(resultOf("work-values", Object.fromEntries(Array.from({ length: 20 }, (_, i) => [String(i), i === 2 ? "5" : "3"]))));
    clean(h);
    expect(h).toContain("أهم 5 قيم مهنية لديك");
    expect(h).toContain("(الأقوى)");
    expect(h).toMatch(/\d\.\d\/5/);
  });

  it("رابط واتساب مرمّز كـurlencode في PHP (علامة + للمسافات)", () => {
    expect(html(resultOf("holland", all("5")))).toMatch(/text=[^"]*\+[^"]*"/);
  });
});
