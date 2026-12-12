import { unzipSync, strFromU8 } from "fflate";

/** A cell as PhpSpreadsheet's `getValue()` gives it: numbers raw (dates stay serials), text, booleans, or null. */
export type CellValue = string | number | boolean | null;

export interface Sheet {
  title: string;
  /** rows × columns from A1 to the last cell in the file (empty cells are null) */
  rows: CellValue[][];
  mergedCells: string[];
}

export class SpreadsheetError extends Error {}

const decode = (text: string): string =>
  text.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, e: string) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[e.toLowerCase()] ?? "";
  });

/** Text of every `<t>` under an element, skipping phonetic runs (what RichText::getPlainText joins). */
function textOf(xml: string): string {
  const stripped = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "");
  return [...stripped.matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)].map((m) => decode(m[1] ?? "")).join("");
}

const attr = (tag: string, name: string): string | undefined => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];

/** "AB12" → [col 28, row 12] */
function addressOf(ref: string): [number, number] {
  const m = /^([A-Z]+)(\d+)$/.exec(ref.toUpperCase());
  if (!m) throw new SpreadsheetError("ملف غير صالح");
  let col = 0;
  for (const ch of m[1]!) col = col * 26 + (ch.charCodeAt(0) - 64);
  return [col, Number(m[2])];
}

function parseSheet(xml: string, shared: string[], title: string): Sheet {
  const cells = new Map<string, CellValue>();
  let maxRow = 1;
  let maxCol = 1;
  for (const m of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const ref = attr(m[1]!, "r");
    if (!ref) continue;
    const [col, row] = addressOf(ref);
    maxRow = Math.max(maxRow, row);
    maxCol = Math.max(maxCol, col);
    const body = m[2] ?? "";
    const type = attr(m[1]!, "t") ?? "n";
    const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(body)?.[1];
    let value: CellValue = null;
    if (type === "inlineStr") value = textOf(/<is\b[\s\S]*?<\/is>/.exec(body)?.[0] ?? "");
    else if (v !== undefined) {
      const raw = decode(v);
      if (type === "s") value = shared[Number(raw)] ?? null;
      else if (type === "str" || type === "e") value = raw;
      else if (type === "b") value = raw === "1";
      else {
        const n = Number(raw);
        value = Number.isNaN(n) ? raw : n;
      }
    }
    cells.set(`${col}:${row}`, value);
  }
  const rows: CellValue[][] = [];
  for (let r = 1; r <= maxRow; r++) {
    const row: CellValue[] = [];
    for (let c = 1; c <= maxCol; c++) row.push(cells.get(`${c}:${r}`) ?? null);
    rows.push(row);
  }
  const mergedCells = [...xml.matchAll(/<mergeCell\b[^>]*\bref="([^"]+)"/g)].map((m) => decode(m[1]!));
  return { title, rows, mergedCells };
}

/** .xlsx: every sheet, in workbook order. (.xls, the old binary format, is not supported.) */
export function readXlsx(bytes: Uint8Array): Sheet[] {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, { filter: (f) => /^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(f.name) });
  } catch {
    throw new SpreadsheetError("الملف ليس بصيغة xlsx صالحة");
  }
  const text = (name: string): string | undefined => (files[name] ? strFromU8(files[name]) : undefined);
  const workbook = text("xl/workbook.xml");
  if (!workbook) throw new SpreadsheetError("الملف ليس بصيغة xlsx صالحة");

  const rels = new Map<string, string>();
  for (const m of (text("xl/_rels/workbook.xml.rels") ?? "").matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = attr(m[1]!, "Id");
    const target = attr(m[1]!, "Target");
    if (id && target) rels.set(id, target.startsWith("/") ? target.slice(1) : `xl/${target}`);
  }
  const shared = [...(text("xl/sharedStrings.xml") ?? "").matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]!));

  const sheets: Sheet[] = [];
  for (const m of workbook.matchAll(/<sheet\b([^>]*)\/?>/g)) {
    const name = attr(m[1]!, "name");
    const rid = attr(m[1]!, "r:id");
    const path = rid ? rels.get(rid) : undefined;
    const xml = path ? text(path) : undefined;
    if (name === undefined || xml === undefined) throw new SpreadsheetError("الملف ليس بصيغة xlsx صالحة");
    sheets.push(parseSheet(xml, shared, decode(name)));
  }
  if (!sheets.length) throw new SpreadsheetError("الملف لا يحتوي على أوراق");
  return sheets;
}

/** Numeric-looking text becomes a number (as Excel's default binder does); the rest stays text. */
const typed = (value: string): CellValue => (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(value) ? Number(value) : value);

/** .csv: one sheet called "Worksheet"; the delimiter is whichever of , ; tab is commonest in the first line. */
export function readCsv(bytes: Uint8Array): Sheet[] {
  const text = new TextDecoder("utf-8").decode(bytes).replace(/^﻿/, "");
  const first = text.split(/\r\n|\n|\r/, 1)[0] ?? "";
  const count = (d: string) => first.split(d).length - 1;
  const delimiter = [",", ";", "\t"].reduce((best, d) => (count(d) > count(best) ? d : best), ",");
  const rows: CellValue[][] = [];
  let row: CellValue[] = [];
  let field = "";
  let quoted = false;
  let started = false;
  const endField = () => {
    row.push(field === "" && !started ? null : typed(field));
    field = "";
    started = false;
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') (quoted = true), (started = true);
    else if (ch === delimiter) endField();
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      endField();
      rows.push(row);
      row = [];
    } else (field += ch), (started = true);
  }
  if (field !== "" || started || row.length) {
    endField();
    rows.push(row);
  }
  const width = Math.max(1, ...rows.map((r) => r.length));
  const padded = rows.map((r) => [...r, ...Array<CellValue>(width - r.length).fill(null)]);
  return [{ title: "Worksheet", rows: padded.length ? padded : [[null]], mergedCells: [] }];
}
