// The old site linked to this page but its view was never written; designed here in the same style as the other admin pages.
import type { AssessmentRow, QuestionRow } from "@/db/adminAssessments";
import type { View } from "@/views/context";

const INPUT = "w-full px-3 py-2 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent";

export function AdminAssessmentQuestions({
  view,
  assessment,
  questions,
  saveAction,
}: {
  view: View;
  assessment: AssessmentRow;
  questions: QuestionRow[];
  saveAction: (data: FormData) => Promise<void>;
}) {
  const { route, flash } = view;
  const start = questions.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <a href={route("admin.assessments.edit", { assessment: assessment.id })} className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition">
          <i className="fas fa-arrow-right text-gray-600"></i>
        </a>
        <div>
          <h2 className="text-2xl font-bold text-brand-dark">أسئلة: {assessment.name}</h2>
          <p className="text-brand-textMuted mt-1">{questions.length} سؤال — الحفظ يحدّث الأسئلة الموجودة بنفس الرمز ويضيف الجديدة</p>
        </div>
      </div>

      {flash.error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl">
          <i className="fas fa-exclamation-circle ml-2"></i>
          {flash.error}
        </div>
      ) : null}

      <div className="bg-white rounded-xl shadow-sm border border-brand-border overflow-hidden" {...{ "x-data": `{ extra: [] }` }}>
        <form id="questions-form" action={saveAction} className="p-6 space-y-4">
          <div className="hidden md:grid grid-cols-12 gap-3 text-xs font-medium text-brand-textMuted">
            <div className="col-span-2">الرمز</div>
            <div className="col-span-5">نص السؤال</div>
            <div className="col-span-2">البُعد</div>
            <div className="col-span-1">الترتيب</div>
            <div className="col-span-2"></div>
          </div>

          {questions.map((q, i) => (
            <div key={q.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <input type="text" name={`questions[${i}][code]`} defaultValue={q.code} maxLength={20} required dir="ltr" className={`${INPUT} md:col-span-2 font-mono text-sm`} />
              <textarea name={`questions[${i}][text_ar]`} defaultValue={q.text_ar} rows={2} required className={`${INPUT} md:col-span-5 resize-none`}></textarea>
              <input type="text" name={`questions[${i}][dimension_key]`} defaultValue={q.dimension_key} maxLength={20} required dir="ltr" className={`${INPUT} md:col-span-2 font-mono text-sm`} />
              <input type="number" name={`questions[${i}][order]`} defaultValue={q.order} min={0} className={`${INPUT} md:col-span-1`} />
              <div className="md:col-span-2">
                <button
                  type="submit"
                  form={`delete-question-${q.id}`}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  title="حذف"
                  {...{ "x-data": "", "x-on:click": "if (!confirm('هل تريد حذف هذا السؤال؟')) $event.preventDefault()" }}
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          ))}

          <template {...{ "x-for": "(row, n) in extra", ":key": "row" }}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <input type="text" {...{ ":name": `'questions[' + (${start} + n) + '][code]'` }} maxLength={20} required dir="ltr" placeholder="مثال: R1" className={`${INPUT} md:col-span-2 font-mono text-sm`} />
              <textarea {...{ ":name": `'questions[' + (${start} + n) + '][text_ar]'` }} rows={2} required placeholder="نص السؤال" className={`${INPUT} md:col-span-5 resize-none`}></textarea>
              <input type="text" {...{ ":name": `'questions[' + (${start} + n) + '][dimension_key]'` }} maxLength={20} required dir="ltr" placeholder="مثال: R" className={`${INPUT} md:col-span-2 font-mono text-sm`} />
              <input type="number" {...{ ":name": `'questions[' + (${start} + n) + '][order]'`, ":value": `${start} + n` }} min={0} className={`${INPUT} md:col-span-1`} />
              <div className="md:col-span-2">
                <button type="button" className="px-3 py-2 text-gray-500 hover:bg-gray-50 rounded-lg transition" title="إزالة" {...{ "x-on:click": "extra.splice(n, 1)" }}>
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>
          </template>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-brand-border">
            <button type="button" className="px-4 py-2 border border-brand-border rounded-lg text-brand-dark hover:bg-gray-50 transition" {...{ "x-on:click": "extra.push(Date.now() + extra.length)" }}>
              <i className="fas fa-plus ml-2"></i>إضافة سؤال
            </button>
            <button type="submit" className="px-6 py-2 bg-brand-primary text-white rounded-lg font-bold hover:bg-brand-primaryDark transition">
              <i className="fas fa-save ml-2"></i>حفظ الأسئلة
            </button>
          </div>
        </form>

        {questions.map((q) => (
          <form key={q.id} id={`delete-question-${q.id}`} method="POST" action={route("admin.assessments.questions.delete", { assessment: assessment.id, question: q.id })}>
            <input type="hidden" name="_method" value="DELETE" />
          </form>
        ))}
      </div>
    </div>
  );
}
