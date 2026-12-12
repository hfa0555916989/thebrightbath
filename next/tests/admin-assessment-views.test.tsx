import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AssessmentRow, AttemptRow, ChapterRow } from "@/db/adminAssessments";
import { requiresAuth } from "@/lib/auth/protected";
import { buildView } from "@/views/context";
import { PhpDate } from "@/views/helpers";
import { AdminAssessmentCreate } from "@/views/admin/AssessmentCreate";
import { AdminAssessmentEdit } from "@/views/admin/AssessmentEdit";
import { AdminAssessmentQuestions } from "@/views/admin/AssessmentQuestions";
import { AdminAssessmentsIndex } from "@/views/admin/AssessmentsIndex";
import { AdminAttemptShow } from "@/views/admin/AttemptShow";
import { AdminAttemptsIndex } from "@/views/admin/AttemptsIndex";
import { AdminChapterCreate } from "@/views/admin/ChapterCreate";
import { AdminChapterEdit } from "@/views/admin/ChapterEdit";
import { AdminChaptersIndex } from "@/views/admin/ChaptersIndex";

const view = (flash = {}) => buildView({}, { id: 1, name: "المدير", email: "a@x.test", role: "admin" }, flash, "/");
const noop = async () => {};
const clean = (html: string) => expect(html).not.toMatch(/undefined|\bNaN\b|\[object|TODO\(blade\)/);

const assessment: AssessmentRow = { id: 4, slug: "holland", type: "interests", name: "اختبار <هولاند>", description: "وصف طويل ".repeat(10), is_active: true, icon: "fa-brain", image: "uploads/assessments/a.png", image_url: "/uploads/assessments/a.png", estimated_minutes: 20, questions_count: 60, attempts_count: 7 };
const attempt = (over: Partial<AttemptRow> = {}): AttemptRow => ({
  id: 12, client_name: "عميل <b>", client_email: "c@x.test", client_phone: "+966 55-1234", has_user: true, assessment_name: "هولاند", type_code: "RIA", summary: "ملخص", scores_json: { R: 10, I: 5 },
  status: "completed", ip_address: "1.2.3.4", counselor_id: 3, counselor_notes: "ملاحظة <i>", counselor_name: "سارة", created_at: new PhpDate(new Date("2026-10-10T09:00:00Z")), ...over,
});
const chapter = (over: Partial<ChapterRow> = {}): ChapterRow => ({ id: 2, title: "الفصل <1>", slug: "s", excerpt: "مقتطف", order: 3, is_free: true, content_html: "<p>نص</p>", cover: "uploads/chapters/c.png", cover_url: "/uploads/chapters/c.png", is_published: true, ...over });

describe("الاختبارات", () => {
  it("القائمة: الاسم مهرّب وعدد الأسئلة والمحاولات وروابط التعديل والمعاينة", () => {
    const html = renderToStaticMarkup(<AdminAssessmentsIndex view={view()} assessments={[assessment, { ...assessment, id: 5, slug: "mbti", is_active: false, image: null, description: null }]} />);
    clean(html);
    expect(html).toContain("اختبار &lt;هولاند&gt;");
    expect(html).toContain("60 سؤال");
    expect(html).toContain("/control-panel/assessments/4/edit");
    expect(html).toContain("/assessments/holland");
    expect(html).toContain("معطّل");
    expect(html).toContain("...");
  });

  it("الإنشاء: نموذج معطّل بلا إرسال", () => {
    const html = renderToStaticMarkup(<AdminAssessmentCreate view={view()} />);
    clean(html);
    expect(html).toMatch(/<input[^>]*disabled=""[^>]*name="name"|<input[^>]*name="name"[^>]*disabled=""/);
    expect(html).toContain("حفظ الاختبار");
  });

  it("التعديل: PUT مخفية، القيم الحالية، النوع محدد، الأخطاء", () => {
    const html = renderToStaticMarkup(<AdminAssessmentEdit view={view()} assessment={assessment} />);
    clean(html);
    expect(html).toMatch(/<input[^>]*name="_method"[^>]*value="PUT"|<input[^>]*value="PUT"[^>]*name="_method"/);
    expect(html).toContain('action="/control-panel/assessments/4"');
    expect(html).toMatch(/enc[tT]ype="multipart\/form-data"/);
    expect(html).toMatch(/<option value="interests" selected/);
    expect(html).toMatch(/<input[^>]*name="is_active"[^>]*type="checkbox"[^>]*checked|<input[^>]*type="checkbox"[^>]*name="is_active"[^>]*checked/);
    expect(html).toContain("/control-panel/assessments/4/questions");
    const err = renderToStaticMarkup(<AdminAssessmentEdit view={view({ errors: { slug: "الرابط مستخدم مسبقاً" }, old: { name: "جديد" } })} assessment={assessment} />);
    expect(err).toContain("الرابط مستخدم مسبقاً");
    expect(err).toContain('value="جديد"');
  });
});

describe("صفحة الأسئلة", () => {
  const questions = [{ id: 1, code: "R1", text_ar: "أحب <العمل> اليدوي", dimension_key: "R", order: 0 }, { id: 2, code: "I1", text_ar: "أحب البحث", dimension_key: "I", order: 1 }];
  it("حقول مرقمة، حذف بنموذج مستقل، وإضافة صفوف جديدة بعد الموجودة", () => {
    const html = renderToStaticMarkup(<AdminAssessmentQuestions view={view()} assessment={assessment} questions={questions} saveAction={noop} />);
    clean(html);
    expect(html).toContain("أحب &lt;العمل&gt; اليدوي");
    expect(html).toContain('name="questions[0][code]"');
    expect(html).toContain('name="questions[1][dimension_key]"');
    expect(html).toContain("(2 + n)");
    expect(html).toContain('form="delete-question-2"');
    expect(html).toContain('action="/control-panel/assessments/4/questions/2"');
    expect(html).toMatch(/<input[^>]*name="_method"[^>]*value="DELETE"|<input[^>]*value="DELETE"[^>]*name="_method"/);
    expect(html).toContain("/control-panel/assessments/4/edit");
  });
  it("بلا أسئلة وبخطأ", () => {
    const html = renderToStaticMarkup(<AdminAssessmentQuestions view={view({ error: "الأسئلة مطلوبة" })} assessment={assessment} questions={[]} saveAction={noop} />);
    expect(html).toContain("الأسئلة مطلوبة");
    expect(html).toContain("(0 + n)");
  });
});

describe("نتائج الاختبارات", () => {
  const page = (items: AttemptRow[], lastPage = 1) => ({ items, page: 1, lastPage, total: items.length });
  const stats = { total: 9, today: 1, this_week: 2, this_month: 3, new: 4, reviewed: 5 };
  const types: [string, string][] = [["holland", "اختبار هولاند"], ["mbti", "اختبار MBTI"]];

  it("القائمة: صفوف وفلاتر وتصدير يحمل الاستعلام وزر حذف بإجراء", () => {
    const html = renderToStaticMarkup(
      <AdminAttemptsIndex view={view()} attempts={page([attempt(), attempt({ id: 13, has_user: false, client_email: null, client_phone: null, status: "viewed" })], 3)} stats={stats} assessmentTypes={types} query={{ search: "سلمى", assessment: "mbti", status: "viewed" }} deleteAction={noop as never} />,
    );
    clean(html);
    expect(html).toContain("عميل &lt;b&gt;");
    expect(html).toContain("بدون بريد");
    expect(html).toContain("https://wa.me/966551234");
    expect(html).toMatch(/\/control-panel\/attempts\/export\?search=%D8%B3|\/control-panel\/attempts\/export\?search=/);
    expect(html).toContain("assessment=mbti");
    expect(html).toMatch(/<option value="mbti" selected/);
    expect(html).toMatch(/<option value="viewed" selected/);
    expect(html).toContain('value="سلمى"');
    expect(html).toContain("/control-panel/attempts/12");
    expect(html).toContain("page=2");
    expect(html).toContain("confirm(");
  });

  it("فارغة: رسالة لا توجد نتائج", () => {
    const html = renderToStaticMarkup(<AdminAttemptsIndex view={view()} attempts={page([])} stats={stats} assessmentTypes={types} query={{}} deleteAction={noop as never} />);
    expect(html).toContain("لا توجد نتائج");
  });

  it("التفاصيل: الدرجات بنسبة الأعلى، الملاحظات مهرّبة، المستشار محدد، روابط التواصل", () => {
    const html = renderToStaticMarkup(<AdminAttemptShow view={view()} attempt={attempt()} counselors={[{ id: 3, name: "سارة" }, { id: 4, name: "ليلى" }]} updateAction={noop} deleteAction={noop} />);
    clean(html);
    expect(html).toContain("width:100%");
    expect(html).toContain("width:50%");
    expect(html).toContain("ملاحظة &lt;i&gt;");
    expect(html).toMatch(/<option value="3" selected/);
    expect(html).toMatch(/<option value="completed" selected/);
    expect(html).toContain("mailto:c@x.test");
    expect(html).toContain("tel:+966 55-1234");
    expect(html).toContain("مستخدم مسجل");
  });

  it("التفاصيل بلا درجات ولا هاتف ولا مستخدم لا تنهار", () => {
    const html = renderToStaticMarkup(<AdminAttemptShow view={view()} attempt={attempt({ scores_json: null, client_phone: null, client_email: null, has_user: false, counselor_id: null, counselor_name: null, counselor_notes: null })} counselors={[]} updateAction={noop} deleteAction={noop} />);
    clean(html);
    expect(html).toContain("لا توجد درجات مسجلة");
    expect(html).toContain("زائر");
    expect(html).not.toContain("wa.me");
  });
});

describe("فصول الكتاب", () => {
  it("القائمة: عدادات المنشور والمسودة وحذف بـ _method وتأكيد", () => {
    const html = renderToStaticMarkup(<AdminChaptersIndex view={view()} chapters={[chapter(), chapter({ id: 3, is_published: false, is_free: false, excerpt: null })]} />);
    clean(html);
    expect(html).toContain("الفصل &lt;1&gt;");
    expect(html).toContain("/control-panel/book-chapters/2/edit");
    expect(html).toMatch(/<input[^>]*name="_method"[^>]*value="DELETE"|<input[^>]*value="DELETE"[^>]*name="_method"/);
    expect(html).toContain('action="/control-panel/book-chapters/2"');
    expect(html).toContain("confirm(");
    expect(renderToStaticMarkup(<AdminChaptersIndex view={view()} chapters={[]} />)).toContain("لا توجد فصول حالياً");
  });

  it("الإنشاء بإجراء، والتعديل PUT بالقيم الحالية", () => {
    const create = renderToStaticMarkup(<AdminChapterCreate view={view()} createAction={noop} />);
    clean(create);
    expect(create).toContain('name="content"');
    const html = renderToStaticMarkup(<AdminChapterEdit view={view()} chapter={chapter()} />);
    clean(html);
    expect(html).toContain('action="/control-panel/book-chapters/2"');
    expect(html).toMatch(/<input[^>]*name="_method"[^>]*value="PUT"|<input[^>]*value="PUT"[^>]*name="_method"/);
    expect(html).toMatch(/<option value="published" selected/);
    expect(html).toMatch(/<input[^>]*name="is_free"[^>]*checked|<input[^>]*checked=""[^>]*name="is_free"/);
    expect(html).toContain("&lt;p&gt;نص&lt;/p&gt;");
    expect(html).toContain("/uploads/chapters/c.png");
  });

  it("بعد فشل الحفظ: القيم المدخلة ومربع المجاني من المُدخل لا من المحفوظ", () => {
    const html = renderToStaticMarkup(<AdminChapterEdit view={view({ old: { title: "عنوان جديد", status: "draft" } })} chapter={chapter()} />);
    expect(html).toContain('value="عنوان جديد"');
    expect(html).toMatch(/<option value="draft" selected/);
    expect(html).not.toMatch(/<input[^>]*name="is_free"[^>]*checked/);
  });
});

describe("حماية المسارات", () => {
  it("كلها تتطلب دخولًا", () => {
    for (const p of ["/control-panel/assessments", "/control-panel/assessments/3/edit", "/control-panel/assessments/3/questions", "/control-panel/attempts", "/control-panel/attempts/export", "/control-panel/attempts/5", "/control-panel/book-chapters", "/control-panel/book-chapters/create"]) expect(requiresAuth(p, "control-panel"), p).toBe(true);
  });
});
