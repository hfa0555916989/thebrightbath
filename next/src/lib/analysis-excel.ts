import { slugify } from "@/lib/slug";
import type { CellValue, Sheet } from "@/lib/spreadsheet/read";

/**
 * A port of AnalysisModelController::parseExcelFile() and its helpers: the uploaded workbook
 * becomes the JSON the model pages render (sections, fields, tables and the raw rows).
 * PHP's loose rules are kept on purpose: "0", 0, "" and null all count as empty.
 */

/** PHP `(string)` of a cell */
const str = (v: CellValue | undefined): string => (v === null || v === undefined ? "" : v === true ? "1" : v === false ? "" : String(v));
/** PHP `trim()` (spaces, tabs, newlines, NUL, vertical tab) */
const trim = (v: CellValue | undefined): string => str(v).replace(/^[ \t\n\r\0\x0B]+|[ \t\n\r\0\x0B]+$/g, "");
/** PHP `empty()` for a cell or string */
const empty = (v: CellValue | undefined): boolean => v === null || v === undefined || v === false || v === 0 || v === "" || v === "0";

export interface Field {
  label?: string;
  type: string;
  placeholder?: CellValue;
  options?: string[];
  columns?: { label: CellValue; type: string }[];
  cells?: CellValue[];
}
export interface Section {
  title: string;
  type: "section" | "table";
  fields: Field[];
  table_headers: CellValue[] | null;
}
export interface SheetData {
  title: string;
  slug: string;
  column_count: number;
  merged_cells: string[];
  sections: Section[];
  raw_data: { row: number; cells: CellValue[] }[];
}
export interface AnalysisWorkbook {
  structure: { sheet_count: number; form_type: "multi_sheet" };
  data: { sheets: SheetData[] };
}

const SECTION_PATTERNS = [
  "المهام", "المسؤوليات", "المهارات", "المؤهلات", "الخبرات", "المتطلبات", "الصلاحيات", "العلاقات", "بيئة العمل", "الكفاءات", "الأهداف", "معلومات",
  "البيانات", "تحليل", "المخاطر", "الفرص", "ملخص", "التوصيات", "معايير", "التقييم", "التطوير", "نقاط القوة", "مجالات",
];
const HEADER_KEYWORDS = ["المستوى", "الأهمية", "الوصف", "التفاصيل", "النسبة", "الوقت", "الموارد", "المؤشرات", "الأولوية", "الحد الأدنى", "المفضل", "الملاحظات", "الإجراءات"];

/** a single short cell that names a section (or two cells at most) */
const isSectionHeader = (firstCell: string, nonEmptyCount: number): boolean => nonEmptyCount <= 2 && SECTION_PATTERNS.some((p) => firstCell.includes(p));

const isTableHeaderRow = (row: CellValue[]): boolean => row.filter((cell) => HEADER_KEYWORDS.some((k) => trim(cell).includes(k))).length >= 2;

function detectFieldType(label: string, placeholder: string): string {
  const l = label.toLowerCase();
  const p = placeholder.toLowerCase();
  if (l.includes("تاريخ") || l.includes("تحديث")) return "date";
  if (l.includes("راتب") || l.includes("سنوات") || l.includes("رقم")) return "number";
  if (p.includes("/") || p.includes("|")) return "select";
  if (l.includes("وصف") || l.includes("مهمة") || l.includes("تفاصيل")) return "textarea";
  return "text";
}

/** "[a / b | c]" → ["a", "b", "c"] */
function extractOptions(text: string): string[] {
  const m = /\[(.+)\]/.exec(text);
  if (!m) return [];
  return m[1]!.split(/[/|]/).map((part) => part.trim()).filter((part) => !empty(part));
}

const fieldOf = (firstCell: string, second: CellValue | undefined): Field => ({
  label: firstCell,
  type: detectFieldType(firstCell, str(second)),
  placeholder: second ?? "",
  options: extractOptions(str(second)),
  columns: [],
});

function parseSheetStructure(data: { row: number; cells: CellValue[] }[], columnCount: number): Section[] {
  const sections: Section[] = [];
  let current: Section | null = null;

  for (const { row: rowNum, cells: row } of data) {
    const firstCell = trim(row[0]);
    const nonEmptyCount = row.filter((v) => !empty(trim(v))).length;

    if (empty(firstCell) && nonEmptyCount === 0) continue;
    if (rowNum === 1 && !empty(firstCell)) continue; // the form's title

    if (isSectionHeader(firstCell, nonEmptyCount)) {
      if (current && current.fields.length) sections.push(current);
      current = { title: firstCell, type: "section", fields: [], table_headers: null };
      continue;
    }

    if (nonEmptyCount >= 2 && isTableHeaderRow(row)) {
      if (current) {
        current.type = "table";
        current.table_headers = row.filter((v) => !empty(trim(v)));
      }
      continue;
    }

    if (current) {
      if (current.type === "table" && current.table_headers) {
        current.fields.push({ type: "table_row", cells: row });
      } else {
        const field = fieldOf(firstCell, row[1]);
        for (let i = 1; i < columnCount; i++) {
          if (!empty(trim(row[i]))) field.columns!.push({ label: row[i] ?? null, type: detectFieldType("", str(row[i])) });
        }
        current.fields.push(field);
      }
    } else {
      current = { title: "البيانات الأساسية", type: "section", fields: [], table_headers: null };
      if (!empty(firstCell) && firstCell !== "البيان") current.fields.push(fieldOf(firstCell, row[1]));
    }
  }
  if (current && current.fields.length) sections.push(current);
  return sections;
}

export function analyseWorkbook(sheets: Sheet[]): AnalysisWorkbook {
  return {
    structure: { sheet_count: sheets.length, form_type: "multi_sheet" },
    data: {
      sheets: sheets.map((sheet) => {
        const columnCount = Math.max(1, ...sheet.rows.map((r) => r.length));
        // rows with at least one non-empty value, keeping their sheet row number
        const raw = sheet.rows.flatMap((cells, i) => (cells.some((v) => !empty(v)) ? [{ row: i + 1, cells }] : []));
        return {
          title: sheet.title,
          slug: slugify(sheet.title),
          column_count: columnCount,
          merged_cells: sheet.mergedCells,
          sections: parseSheetStructure(raw, columnCount),
          raw_data: raw,
        };
      }),
    },
  };
}
