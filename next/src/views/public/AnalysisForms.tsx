"use client";
// Client side of the analysis model pages (the Alpine `analysisForm…` / `dynamicForm` of the Blade views).
import { useState } from "react";
import type { Field, Section, SheetData } from "@/lib/analysis-excel";

type Values = Record<string, string>;
const ICONS = ["fa-info-circle", "fa-tasks", "fa-star", "fa-graduation-cap", "fa-chart-bar", "fa-clipboard-list", "fa-cogs", "fa-lightbulb"];

/** PHP: a value that is not `empty()` */
const filled = (v: unknown): boolean => !(v === null || v === undefined || v === false || v === "" || v === "0" || v === 0);
const text = (v: unknown): string => (v === null || v === undefined || v === false ? "" : String(v));
const has = (label: string, words: string[]) => words.some((w) => label.includes(w));
const optionsOf = (cell: string): string[] | null => {
  const m = cell.match(/\[(.+)\]/);
  return m?.[1] ? m[1].split(/[/|]/) : null;
};
const LARGE = ["ملاحظات", "وصف", "خطة", "هدف", "مسؤولية", "مهمة", "نقاط", "مجالات"];

function useValues(): [Values, (key: string) => { value: string; onChange: (e: { target: { value: string } }) => void }, () => void] {
  const [values, setValues] = useState<Values>({});
  const bind = (key: string) => ({ value: values[key] ?? "", onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value })) });
  return [values, bind, () => setValues({})];
}

/** shared by both pages: [input classes, per-variant] */
interface Look {
  th: string;
  cellInput: string;
  input: string;
  select: string;
  textarea: string;
  cellLabel: string;
  tableClass: string;
  thPad: string;
  sectionTitle: "h3" | "h4";
}

function FormSections({ sheet, sheetIndex, color, keyOf, bind, look, show }: { sheet: SheetData; sheetIndex: number; color: string; keyOf: (...p: number[]) => string; bind: ReturnType<typeof useValues>[1]; look: Look; show: boolean }) {
  const Title = look.sectionTitle;
  return (
    <>
      {sheet.sections.map((section: Section, sectionIndex) => (
        <div key={sectionIndex} className={show ? "form-section" : `form-section pb-6 ${sectionIndex !== sheet.sections.length - 1 ? "border-b border-gray-200" : ""}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
              <i className={`fas ${ICONS[sectionIndex % ICONS.length]}`} style={{ color }}></i>
            </div>
            <Title className="text-xl font-bold text-brand-dark">{section.title}</Title>
          </div>
          {section.type === "table" && section.table_headers && section.table_headers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className={look.tableClass}>
                <thead>
                  <tr className="border-b-2" style={{ borderColor: color }}>
                    {section.table_headers.map((header, i) => (
                      <th key={i} className={look.thPad} style={{ backgroundColor: `${color}15`, color }}>
                        {text(header)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.fields.map((field: Field, fieldIndex) =>
                    field.type === "table_row" ? (
                      <tr key={fieldIndex} className="border-b border-gray-100 hover:bg-gray-50">
                        {(field.cells ?? []).map((cell, cellIndex) =>
                          cellIndex < (section.table_headers?.length ?? 0) ? (
                            <td key={cellIndex} className="px-2 py-2">
                              {cellIndex === 0 && filled(cell) ? (
                                <span className={look.cellLabel}>{text(cell)}</span>
                              ) : (
                                (() => {
                                  const cellValue = text(cell);
                                  const options = optionsOf(cellValue);
                                  const key = keyOf(sheetIndex, sectionIndex, fieldIndex, cellIndex);
                                  return options ? (
                                    <select className={look.cellInput} {...bind(key)}>
                                      <option value="">اختر...</option>
                                      {options.map((opt, i) => (
                                        <option key={i} value={opt.trim()}>
                                          {opt.trim()}
                                        </option>
                                      ))}
                                    </select>
                                  ) : (
                                    <input type="text" className={look.cellInput} {...bind(key)} placeholder={filled(cellValue) ? cellValue : show ? "أدخل البيانات..." : "..."} />
                                  );
                                })()
                              )}
                            </td>
                          ) : null,
                        )}
                      </tr>
                    ) : null,
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {section.fields.map((field: Field, fieldIndex) => {
                const label = text(field.label);
                if (!filled(field.label) || label === "البيان") return null;
                const columns = field.columns ?? [];
                const key = keyOf(sheetIndex, sectionIndex, fieldIndex);
                const placeholder = filled(field.placeholder) ? text(field.placeholder) : `أدخل ${label}${show ? "..." : ""}`;
                const options = field.options ?? [];
                if (columns.length > 0) {
                  const cols = show ? columns.length + 1 : Math.min(columns.length + 1, 4);
                  return (
                    <div key={fieldIndex} className={`md:col-span-2 grid grid-cols-1 md:grid-cols-${cols} gap-${show ? 4 : 3} p-4 bg-gray-50 rounded-xl`}>
                      <div className={show ? "field-group" : undefined}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                        {show && options.length > 0 ? (
                          <select className={look.select} {...bind(`${key}_0`)}>
                            <option value="">اختر...</option>
                            {options.map((opt, i) => (
                              <option key={i} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input type={show ? (field.type === "date" ? "date" : field.type === "number" ? "number" : "text") : "text"} className={look.input} {...bind(`${key}_0`)} placeholder={`أدخل ${label}`} />
                        )}
                      </div>
                      {columns.map((column, colIndex) => (
                        <div key={colIndex} className={show ? "field-group" : undefined}>
                          <label className="block text-sm font-medium text-gray-700 mb-2">{text(column.label)}</label>
                          <input type="text" className={look.input} {...bind(`${key}_${colIndex + 1}`)} placeholder={`أدخل ${text(column.label)}`} />
                        </div>
                      ))}
                    </div>
                  );
                }
                const large = show ? field.type === "textarea" || has(label, LARGE) : has(label, LARGE);
                const span = show ? (has(label, ["ملاحظات", "وصف", "خطة"]) ? "md:col-span-2" : "") : large ? "md:col-span-2" : "";
                return (
                  <div key={fieldIndex} className={show ? `field-group ${span}` : span}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                    {options.length > 0 ? (
                      <select className={look.select} {...bind(key)}>
                        <option value="">اختر...</option>
                        {options.map((opt, i) => (
                          <option key={i} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : large ? (
                      <textarea rows={show ? 3 : 2} className={look.textarea} {...bind(key)} placeholder={placeholder}></textarea>
                    ) : (show ? field.type === "date" : false) || label.includes("تاريخ") ? (
                      <input type="date" className={look.input} {...bind(key)} />
                    ) : (
                      <input type="text" className={look.input} {...bind(key)} placeholder={placeholder} />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </>
  );
}

function SheetTabs({ sheets, active, setActive, pad }: { sheets: SheetData[]; active: number; setActive: (i: number) => void; pad: string }) {
  if (sheets.length <= 1) return null;
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-6 overflow-x-auto">
      <div className="flex gap-2 min-w-max">
        {sheets.map((sheet, i) => (
          <button key={i} onClick={() => setActive(i)} className={`${active === i ? "bg-brand-gold text-brand-dark" : "bg-gray-100 text-gray-600 hover:bg-gray-200"} ${pad} rounded-xl font-medium transition whitespace-nowrap`}>
            <i className="fas fa-file-alt ml-2"></i>
            {sheet.title}
          </button>
        ))}
      </div>
    </div>
  );
}

const INDEX_LOOK: Look = {
  th: "",
  tableClass: "w-full border-collapse text-sm",
  thPad: "px-3 py-3 text-right font-bold text-sm",
  cellLabel: "font-medium text-gray-700 text-sm",
  cellInput: "w-full px-2 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:outline-none transition focus:border-brand-gold",
  input: "w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:outline-none transition focus:border-brand-gold",
  select: "w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:outline-none transition focus:border-brand-gold",
  textarea: "w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:outline-none transition focus:border-brand-gold resize-none",
  sectionTitle: "h4",
};

const SHOW_LOOK: Look = {
  th: "",
  tableClass: "w-full border-collapse",
  thPad: "px-4 py-3 text-right font-bold text-sm",
  cellLabel: "font-medium text-gray-700",
  cellInput: "form-input w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:border-transparent transition",
  input: "form-input w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:border-transparent transition",
  select: "form-input w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:border-transparent transition",
  textarea: "form-input w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:border-transparent transition resize-none",
  sectionTitle: "h3",
};

/** one model on /analysis-models */
export function IndexModel({ name, description, icon, color, sheets }: { name: string; description: string | null; icon: string; color: string; sheets: SheetData[] }) {
  const [active, setActive] = useState(0);
  const [, bind, reset] = useValues();
  const keyOf = (...p: number[]) => `f_${p.join("_")}`;
  return (
    <section className="py-8 bg-brand-bg">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
              <i className={`fas ${icon} text-2xl`} style={{ color }}></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-brand-dark">{name}</h2>
              {description ? <p className="text-brand-textMuted">{description}</p> : null}
            </div>
          </div>
          <SheetTabs sheets={sheets} active={active} setActive={setActive} pad="px-5 py-3" />
          {sheets.map((sheet, sheetIndex) => (
            <div key={sheetIndex} style={{ display: active === sheetIndex ? undefined : "none" }} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
              <div className="p-6 text-center border-b-4" style={{ borderColor: color, background: `linear-gradient(135deg, ${color}15, ${color}05)` }}>
                <h3 className="text-2xl font-bold" style={{ color }}>
                  {sheet.title}
                </h3>
              </div>
              <div className="p-4 bg-gray-50 border-b border-gray-200 print-hide">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <i className="fas fa-info-circle" style={{ color }}></i>
                    <span>أكمل الحقول ثم قم بالطباعة</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={reset} className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-100 transition">
                      <i className="fas fa-undo"></i>
                      إعادة تعيين
                    </button>
                    <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 text-white rounded-xl hover:opacity-90 transition" style={{ backgroundColor: color }}>
                      <i className="fas fa-print"></i>
                      طباعة
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6 md:p-8 space-y-8">
                <FormSections sheet={sheet} sheetIndex={sheetIndex} color={color} keyOf={keyOf} bind={bind} look={INDEX_LOOK} show={false} />
              </div>
              <div className="p-4 bg-gray-50 border-t border-gray-200 text-center print-hide">
                <p className="text-sm text-gray-500">
                  <i className="fas fa-shield-alt ml-1" style={{ color }}></i>
                  بياناتك آمنة ولا يتم حفظها على الخادم
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** the form of /analysis-models/{model} */
export function ShowForm({ color, logo, sheets, backHref }: { color: string; logo: string; sheets: SheetData[]; backHref: string }) {
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const [, bind, reset] = useValues();
  const keyOf = (...p: number[]) => p.join("_");

  const printForm = () => window.print();
  const downloadPDF = async () => {
    const html2pdf = (window as unknown as { html2pdf?: () => { set: (o: unknown) => { from: (e: HTMLElement) => { save: () => Promise<void> } } } }).html2pdf;
    const element = document.getElementById(`printableForm-${active}`);
    if (!html2pdf || !element) return;
    setBusy(true);
    const opt = { margin: 10, filename: `${sheets[active]?.title || "نموذج"}.pdf`, image: { type: "jpeg", quality: 0.98 }, html2canvas: { scale: 2, useCORS: true, logging: false }, jsPDF: { unit: "mm", format: "a4", orientation: "portrait" } };
    try {
      await html2pdf().set(opt).from(element).save();
    } finally {
      setBusy(false);
    }
  };
  const confirmReset = () => {
    if (confirm("هل أنت متأكد من إعادة تعيين جميع الحقول؟")) reset();
  };
  const spinner = <><i className="fas fa-spinner fa-spin ml-2"></i> جاري التحميل...</>;

  return (
    <section className="py-8 bg-brand-bg">
      <div className="container mx-auto px-6">
        <div className="max-w-5xl mx-auto">
          <SheetTabs sheets={sheets} active={active} setActive={setActive} pad="px-4 py-3" />
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 sticky top-20 z-30 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <i className="fas fa-info-circle text-brand-gold"></i>
                <span>أكمل الحقول ثم قم بالطباعة أو التحميل</span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={confirmReset} className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition">
                  <i className="fas fa-undo"></i>
                  <span className="hidden sm:inline">إعادة تعيين</span>
                </button>
                <button onClick={printForm} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-DEFAULT text-white rounded-xl hover:bg-brand-dark transition">
                  <i className="fas fa-print"></i>
                  <span className="hidden sm:inline">طباعة</span>
                </button>
                <button onClick={downloadPDF} disabled={busy} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold text-brand-dark rounded-xl font-medium hover:bg-brand-goldDeep transition">
                  {busy ? spinner : <><i className="fas fa-download"></i><span className="hidden sm:inline">تحميل PDF</span></>}
                </button>
              </div>
            </div>
          </div>
          {sheets.map((sheet, sheetIndex) => (
            <div key={sheetIndex} style={{ display: active === sheetIndex ? undefined : "none" }} id={`printableForm-${sheetIndex}`} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden printable-form">
              <div className="p-6 text-center border-b-4" style={{ borderColor: color, background: `linear-gradient(135deg, ${color}15, ${color}05)` }}>
                <div className="flex items-center justify-center gap-4 mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logo} alt="الطريق المشرق" className="h-16 print:h-12" />
                </div>
                <h2 className="text-2xl font-bold" style={{ color }}>
                  {sheet.title}
                </h2>
              </div>
              <div className="p-6 md:p-8 space-y-8">
                <FormSections sheet={sheet} sheetIndex={sheetIndex} color={color} keyOf={keyOf} bind={bind} look={SHOW_LOOK} show={true} />
              </div>
              <div className="p-6 bg-gray-50 border-t border-gray-200 print:hidden">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-gray-500">
                    <i className="fas fa-shield-alt text-brand-gold ml-1"></i>
                    بياناتك آمنة ولا يتم حفظها على الخادم
                  </p>
                  <div className="flex items-center gap-3">
                    <button onClick={printForm} className="inline-flex items-center gap-2 px-6 py-3 bg-brand-DEFAULT text-white rounded-xl hover:bg-brand-dark transition">
                      <i className="fas fa-print"></i>
                      طباعة النموذج
                    </button>
                    <button onClick={downloadPDF} disabled={busy} className="inline-flex items-center gap-2 px-6 py-3 bg-brand-gold text-brand-dark rounded-xl font-bold hover:bg-brand-goldDeep transition">
                      {busy ? spinner : <><i className="fas fa-file-pdf"></i>تحميل PDF</>}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div className="mt-8 text-center print:hidden">
            <a href={backHref} className="inline-flex items-center gap-2 text-brand-DEFAULT hover:text-brand-dark font-medium transition">
              <i className="fas fa-arrow-right"></i>
              العودة لجميع النماذج
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
