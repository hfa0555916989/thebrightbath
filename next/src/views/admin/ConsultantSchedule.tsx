// Ported from resources/views/admin/consultants/schedule.blade.php
import type { AdminConsultant, DaySchedule } from "@/db/adminConsultants";
import type { View } from "@/views/context";

/** ConsultantSchedule::$daysArabic */
export const DAYS_ARABIC = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function AdminConsultantSchedule({ view, consultant, schedules, saveAction }: { view: View; consultant: AdminConsultant; schedules: Record<number, DaySchedule>; saveAction: (data: FormData) => Promise<void> }) {
  const { route } = view;

  return (
    <div className="max-w-4xl">
      <form action={saveAction} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-4 mb-6">
            {consultant.photo ? (
              <img src={consultant.photo_url} className="w-16 h-16 rounded-full object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-brand-gold/20 flex items-center justify-center">
                <i className="fas fa-user text-2xl text-brand-gold"></i>
              </div>
            )}
            <div>
              <h3 className="text-xl font-bold text-brand-dark">{consultant.user.name}</h3>
              <p className="text-gray-500">{consultant.specialization_ar}</p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <i className="fas fa-info-circle text-blue-600 mt-1"></i>
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">تعليمات:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>حدد الأيام المتاحة للمستشار</li>
                  <li>حدد وقت البداية والنهاية لكل يوم</li>
                  <li>سيتمكن العملاء من الحجز ضمن هذه الأوقات</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {DAYS_ARABIC.map((dayName, dayNum) => {
              const schedule = schedules[dayNum];
              const on = Boolean(schedule?.is_available);
              return (
                <div key={dayNum} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-gray-50 rounded-xl" {...{ "x-data": `{ on: ${on} }` }}>
                  <input type="hidden" name={`schedules[${dayNum}][day_of_week]`} value={dayNum} />

                  <label className="flex items-center gap-3 w-32 cursor-pointer">
                    <input type="checkbox" name={`schedules[${dayNum}][is_available]`} value="1" defaultChecked={on} className="w-5 h-5 text-brand-gold rounded focus:ring-brand-gold schedule-toggle" data-day={dayNum} {...{ "x-model": "on" }} />
                    <span className="font-medium text-brand-dark">{dayName}</span>
                  </label>

                  <div className="flex items-center gap-3 flex-1" id={`times-${dayNum}`} style={{ opacity: on ? 1 : 0.5 }} {...{ ":style": "{ opacity: on ? 1 : 0.5 }" }}>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-500">من</label>
                      <input type="time" name={`schedules[${dayNum}][start_time]`} defaultValue={schedule ? schedule.start_time.slice(0, 5) : "09:00"} disabled={!on} {...{ ":disabled": "!on" }} className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold time-input" />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-500">إلى</label>
                      <input type="time" name={`schedules[${dayNum}][end_time]`} defaultValue={schedule ? schedule.end_time.slice(0, 5) : "17:00"} disabled={!on} {...{ ":disabled": "!on" }} className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold time-input" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" className="bg-brand-gold text-brand-dark px-8 py-3 rounded-xl font-medium hover:bg-brand-goldDeep transition">
            <i className="fas fa-save ml-2"></i>
            حفظ الجدول
          </button>
          <a href={route("admin.consultants.index")} className="bg-gray-200 text-gray-700 px-8 py-3 rounded-xl font-medium hover:bg-gray-300 transition">
            رجوع
          </a>
        </div>
      </form>
    </div>
  );
}
