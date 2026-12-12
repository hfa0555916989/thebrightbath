import { describe, expect, it } from "vitest";
import { analyseWorkbook } from "@/lib/analysis-excel";
import { readCsv, readXlsx, SpreadsheetError } from "@/lib/spreadsheet/read";
import { makeXlsx } from "./helpers/xlsx";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("قراءة xlsx", () => {
  it("كل الأوراق بترتيبها وعناوينها والخلايا الفارغة null والأرقام خام", () => {
    const sheets = readXlsx(makeXlsx([{ name: "الأولى", rows: [["أ", null, 5], [null, "ب", 2.5]], merges: ["A1:B1"] }, { name: "Two & <b>", rows: [["x"]] }]));
    expect(sheets.map((s) => s.title)).toEqual(["الأولى", "Two & <b>"]);
    expect(sheets[0]!.rows).toEqual([["أ", null, 5], [null, "ب", 2.5]]);
    expect(sheets[0]!.mergedCells).toEqual(["A1:B1"]);
  });
  it("النص المنسق يُدمج نصًا عاديًا، والصيغة تعطي قيمتها المخزنة، والمنطقي", () => {
    const [s] = readXlsx(makeXlsx([{ name: "S", rows: [[{ rich: ["مرحبا ", "بالعالم"] }, { formula: "A2+1", cached: 7 }, { formula: 'CONCAT("a","b")', cached: "ab" }, true, false]] }]));
    expect(s!.rows[0]).toEqual(["مرحبا بالعالم", 7, "ab", true, false]);
  });
  it("ملف غير xlsx أو بلا مصنف يرفض", () => {
    expect(() => readXlsx(bytes("not a zip"))).toThrow(SpreadsheetError);
    expect(() => readXlsx(makeXlsx([]))).toThrow(SpreadsheetError);
  });
});

describe("قراءة csv", () => {
  it("ورقة واحدة باسم Worksheet، والفاصلة المنقوطة والاقتباس وBOM، والأرقام أرقام", () => {
    const [s] = readCsv(bytes('﻿الاسم;العمر;ملاحظة\r\n"علي; الأول";30;"قال ""مرحبا"""\n\nx;007;'));
    expect(s!.title).toBe("Worksheet");
    expect(s!.rows).toEqual([["الاسم", "العمر", "ملاحظة"], ["علي; الأول", 30, 'قال "مرحبا"'], [null], ["x", "007", null]].map((r) => [...r, ...Array(3 - r.length).fill(null)]));
  });
  it("ملف فارغ يعطي ورقة بخلية واحدة", () => {
    expect(readCsv(bytes(""))[0]!.rows).toEqual([[null]]);
  });
});

describe("تحليل الأقسام", () => {
  const analyse = (rows: (string | number | null)[][]) => analyseWorkbook([{ title: "نموذج", rows, mergedCells: [] }]).data.sheets[0]!;

  it("البنية العامة: عدد الأوراق وslug والأعمدة والصفوف غير الفارغة بأرقامها", () => {
    const wb = analyseWorkbook([{ title: "ورقة 1", rows: [["العنوان", null, null], [null, null, null], ["الاسم", "نص", null]], mergedCells: ["A1:C1"] }]);
    expect(wb.structure).toEqual({ sheet_count: 1, form_type: "multi_sheet" });
    const sheet = wb.data.sheets[0]!;
    expect(sheet).toMatchObject({ title: "ورقة 1", slug: "wrqh-1", column_count: 3, merged_cells: ["A1:C1"] });
    expect(sheet.raw_data.map((r) => r.row)).toEqual([1, 3]);
  });

  it("الصف الأول عنوان النموذج ويُتجاوز، وقبل أي قسم يُنشأ قسم افتراضي (و«البيان» لا يصير حقلًا)", () => {
    const a = analyse([["عنوان النموذج"], ["الاسم الكامل", "اكتب هنا"], ["الراتب", null]]);
    expect(a.sections).toHaveLength(1);
    expect(a.sections[0]).toMatchObject({ title: "البيانات الأساسية", type: "section", table_headers: null });
    expect(a.sections[0]!.fields.map((f) => [f.label, f.type])).toEqual([["الاسم الكامل", "text"], ["الراتب", "number"]]);
    const b = analyse([["x"], ["البيان", "القيمة"], ["تاريخ التحديث", "yyyy"]]);
    expect(b.sections[0]!.fields.map((f) => f.label)).toEqual(["تاريخ التحديث"]);
  });

  it("رؤوس الأقسام: خلية أو خليتان تحوي كلمة قسم؛ غير ذلك حقل", () => {
    const a = analyse([["t"], ["المهام الرئيسية"], ["وصف المهمة", "تفاصيل"], ["المهارات", "أ", "ب"], ["حقل عادي", "قيمة"]]);
    expect(a.sections.map((s) => s.title)).toEqual(["المهام الرئيسية"]);
    // «المهارات» بثلاث خلايا ليست رأس قسم فتصير حقلًا بعمودين إضافيين
    const fields = a.sections[0]!.fields;
    expect(fields.map((f) => f.label)).toEqual(["وصف المهمة", "المهارات", "حقل عادي"]);
    expect(fields[1]!.columns).toEqual([{ label: "أ", type: "text" }, { label: "ب", type: "text" }]);
    expect(fields[0]!.type).toBe("textarea");
  });

  it("القسم بلا حقول لا يُضاف، والأخير يُضاف", () => {
    const a = analyse([["t"], ["المخاطر"], ["الفرص"], ["حقل", "x"]]);
    expect(a.sections.map((s) => s.title)).toEqual(["الفرص"]);
  });

  it("صف رؤوس الجدول (كلمتان مفتاحيتان) يحول القسم إلى table وما بعده table_row", () => {
    const a = analyse([["t"], ["تحليل المخاطر"], ["المستوى", "الوصف", "الأولوية"], ["عال", "x", 1], ["منخفض", "y", 2]]);
    const sec = a.sections[0]!;
    expect(sec).toMatchObject({ type: "table", table_headers: ["المستوى", "الوصف", "الأولوية"] });
    expect(sec.fields).toEqual([{ type: "table_row", cells: ["عال", "x", 1] }, { type: "table_row", cells: ["منخفض", "y", 2] }]);
  });

  it("الخيارات من [أ / ب | ج] ونوع select، والتاريخ يغلب والصفر يُعد فارغًا", () => {
    const a = analyse([["t"], ["الحالة", "[أعزب / متزوج | آخر]"], ["تاريخ الميلاد", "[a/b]"], ["صفر", 0]]);
    const [status, date, zero] = a.sections[0]!.fields;
    expect(status).toMatchObject({ type: "select", options: ["أعزب", "متزوج", "آخر"], placeholder: "[أعزب / متزوج | آخر]" });
    expect(date!.type).toBe("date");
    // الخلية 0 فارغة: الصف يبقى (لأن "صفر" غير فارغة) والعمود الإضافي لا يُضاف
    expect(zero!.columns).toEqual([]);
  });

  it("صف بقيمة صفر فقط يُسقط من raw_data (PHP empty)", () => {
    const a = analyse([["t"], [0, "0", null], ["x"]]);
    expect(a.raw_data.map((r) => r.row)).toEqual([1, 3]);
  });
});
