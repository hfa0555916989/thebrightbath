import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PublicModel } from "@/db/publicModels";
import { buildView } from "@/views/context";
import { AnalysisModelShow } from "@/views/public/AnalysisModelShow";
import { AnalysisModelsIndex } from "@/views/public/AnalysisModelsIndex";

const view = buildView({}, null, {}, "/");
const clean = (html: string) => expect(html).not.toMatch(/undefined|\bNaN\b|\[object|TODO\(blade\)/);

const model = (over: Partial<PublicModel> = {}): PublicModel => ({
  id: 3, slug: "job", name: "تحليل <وظيفي>", description: "وصف", icon: "fa-users", color: "#112233", filePath: "x", originalFileName: "x.xlsx",
  sheets: [
    {
      title: "ورقة أولى", slug: "w1", column_count: 3, merged_cells: [], raw_data: [],
      sections: [
        { title: "معلومات عامة", type: "section", table_headers: null, fields: [
          { label: "اسم الوظيفة", type: "text", placeholder: "مثال" },
          { label: "تاريخ التعيين", type: "text" },
          { label: "ملاحظات", type: "text" },
          { label: "المستوى", type: "text", options: ["مبتدئ", "متقدم"] },
          { label: "البيان", type: "text" },
          { label: "الكفاءة", type: "text", columns: [{ label: "الدرجة", type: "text" }] },
        ] },
        { title: "جدول", type: "table", table_headers: ["البند", "التقييم"], fields: [
          { type: "table_row", cells: ["المهارة", "[ممتاز/جيد|ضعيف]"] },
          { type: "header", cells: ["x"] },
        ] },
      ],
    },
    { title: "ورقة ثانية", slug: "w2", column_count: 1, merged_cells: [], raw_data: [], sections: [] },
  ],
  ...over,
});

describe("صفحات نماذج التحليل العامة", () => {
  it("الفهرس: الأوراق والحقول بأنواعها وخيارات الجدول", () => {
    const html = renderToStaticMarkup(<AnalysisModelsIndex view={view} models={[model()]} />);
    clean(html);
    expect(html).toContain("تحليل &lt;وظيفي&gt;");
    expect(html).toContain("ورقة أولى");
    expect(html).toContain("ورقة ثانية");
    expect(html).toContain('type="date"'); // «تاريخ»
    expect(html).toContain("<textarea"); // «ملاحظات»
    expect(html).toContain('placeholder="مثال"');
    expect(html).toContain("<option value=\"مبتدئ\">"); // خيارات الحقل
    expect(html).toContain("<option value=\"ممتاز\">");
    expect(html).toContain("<option value=\"جيد\">");
    expect(html).toContain("<option value=\"ضعيف\">");
    expect(html).toContain("الدرجة");
    expect(html).not.toContain("البيان"); // حقل «البيان» لا يظهر
    expect(html).toContain("/contact");
  });

  it("الفهرس: نموذج بلا أوراق لا يظهر، وبلا نماذج تظهر الحالة الفارغة", () => {
    expect(renderToStaticMarkup(<AnalysisModelsIndex view={view} models={[model({ sheets: [] })]} />)).not.toContain("تحليل &lt;وظيفي&gt;");
    expect(renderToStaticMarkup(<AnalysisModelsIndex view={view} models={[]} />)).toContain("لا توجد نماذج متاحة حالياً");
  });

  it("العرض: العنوان وعدد النماذج والحقول وزر PDF والعودة", () => {
    const html = renderToStaticMarkup(<AnalysisModelShow view={view} model={model()} />);
    clean(html);
    expect(html).toContain("يحتوي على 2 نماذج");
    expect(html).toContain('id="printableForm-0"');
    expect(html).toContain('id="printableForm-1"');
    expect(html).toContain("تحميل PDF");
    expect(html).toContain("html2pdf");
    expect(html).toContain('href="/analysis-models"');
    expect(html).toContain("--tw-ring-color: #112233");
  });

  it("العرض: ورقة واحدة تغيّر العبارة ولا تظهر التبويبات", () => {
    const html = renderToStaticMarkup(<AnalysisModelShow view={view} model={model({ sheets: [model().sheets[0]!] })} />);
    expect(html).toContain("أكمل النموذج التالي وقم بتحميله أو طباعته");
    expect(html).not.toContain("min-w-max");
  });
});
