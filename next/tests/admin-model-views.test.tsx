import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ModelRow } from "@/db/adminModels";
import { buildView } from "@/views/context";
import { PhpDate } from "@/views/helpers";
import { AdminModelCreate } from "@/views/admin/ModelCreate";
import { AdminModelEdit } from "@/views/admin/ModelEdit";
import { AdminModelsIndex } from "@/views/admin/ModelsIndex";

const view = (flash = {}) => buildView({}, { id: 1, name: "المدير", email: "a@x.test", role: "admin" }, flash, "/");
const noop = async () => {};
const clean = (html: string) => expect(html).not.toMatch(/undefined|\bNaN\b|\[object|TODO\(blade\)/);
const hidden = (html: string, value: string) => expect(html).toMatch(new RegExp(`name="_method"[^>]*value="${value}"|value="${value}"[^>]*name="_method"`));

const model = (over: Partial<ModelRow> = {}): ModelRow => ({
  id: 5, name: "نموذج <مهم>", slug: "model-1", description: "وصف طويل جدًا ".repeat(10), icon: "fa-users", color: "#112233", original_file_name: "ملف.xlsx", file_path: "analysis-models/a.xlsx",
  column_count: 0, row_count: 0, has_data: true, is_active: true, is_featured: true, views_count: 1234, downloads_count: 56, created_at: new PhpDate(new Date("2026-10-10T09:00:00Z")), created_at_date: new Date("2026-10-10T09:00:00Z"), ...over,
});

describe("نماذج التحليل", () => {
  it("القائمة: الإحصاءات والتبديل PATCH والحذف DELETE والمعاينة بالـslug", () => {
    const html = renderToStaticMarkup(<AdminModelsIndex view={view()} models={[model(), model({ id: 6, slug: "m2", is_active: false, is_featured: false, original_file_name: null, has_data: false, views_count: 1000, downloads_count: 4 })]} />);
    clean(html);
    expect(html).toContain("نموذج &lt;مهم&gt;");
    expect(html).toContain("2,234"); // مجموع المشاهدات 1234 + 1000 بتنسيق الأرقام
    expect(html).toContain("/control-panel/analysis-models/5/toggle-active");
    hidden(html, "PATCH");
    hidden(html, "DELETE");
    expect(html).toContain("/control-panel/analysis-models/5/edit");
    expect(html).toContain("/analysis-models/model-1");
    expect(html).toContain("مميز");
    expect(html).toContain("لا يوجد ملف");
    expect(html).toContain("0 صف");
    expect(html).toContain("...");
    expect(html).toContain("2026/10/10");
    expect(html).toContain("معطّل");
  });

  it("القائمة الفارغة", () => {
    const html = renderToStaticMarkup(<AdminModelsIndex view={view()} models={[]} />);
    clean(html);
    expect(html).toContain("لا توجد نماذج بعد");
  });

  it("الإنشاء: ملف مطلوب بالصيغ الثلاث والاسم مطلوب وأخطاء الحقول وقيم old", () => {
    const html = renderToStaticMarkup(<AdminModelCreate view={view({ errors: { name: "اسم النموذج مطلوب", excel_file: "ملف Excel مطلوب" }, old: { name: "قديم", color: "#abcdef" } })} action={noop} />);
    clean(html);
    expect(html).toMatch(/name="excel_file"[^>]*required|required=""[^>]*name="excel_file"/);
    expect(html).toContain('accept=".xlsx,.xls,.csv"');
    expect(html).toContain("اسم النموذج مطلوب");
    expect(html).toContain("ملف Excel مطلوب");
    expect(html).toMatch(/name="name"[^>]*value="قديم"|value="قديم"[^>]*name="name"/);
    expect(html).toMatch(/name="color"[^>]*value="#abcdef"|value="#abcdef"[^>]*name="color"/);
    expect(html).toMatch(/name="is_active"[^>]*checked=""|checked=""[^>]*name="is_active"/);
    expect(html).not.toMatch(/name="is_featured"[^>]*checked/);
  });

  it("التعديل: PUT والقيم الحالية والملف الحالي والحذف في نموذج مستقل (لا تداخل نماذج)", () => {
    const html = renderToStaticMarkup(<AdminModelEdit view={view()} model={model({ description: null })} />);
    clean(html);
    expect(html).toContain("/control-panel/analysis-models/5");
    hidden(html, "PUT");
    hidden(html, "DELETE");
    expect(html).toContain("ملف.xlsx");
    expect(html).toContain("1,234");
    expect(html).toContain("56");
    expect(html).toContain("تاريخ الإنشاء");
    expect(html).toMatch(/name="excel_file"(?![^>]*required)/);
    // لا <form> داخل <form>: كل وسم فتح يسبقه إغلاق السابق
    let depth = 0;
    for (const tag of html.match(/<\/?form\b/g) ?? []) {
      depth += tag === "</form" ? -1 : 1;
      expect(depth).toBeLessThanOrEqual(1);
    }
    // زر الحذف يتبع نموذج الحذف، وزر الحفظ يتبع نموذج التعديل (الأول داخله)
    expect(html).toMatch(/<button[^>]*form="delete-model"/);
  });

  it("التعديل بلا ملف حالٍ لا يعرض بطاقة الملف الحالي", () => {
    const html = renderToStaticMarkup(<AdminModelEdit view={view()} model={model({ file_path: null })} />);
    expect(html).not.toContain("الملف الحالي");
  });
});
