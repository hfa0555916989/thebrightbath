// Generated from resources/views/consultant/schedule.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import { saveScheduleAction } from "@/app/(consultant)/actions";
import type { ScheduleDay } from "@/db/consultantPanel";
import type { View } from "@/views/context";
import { clock, firstChar } from "@/views/helpers";

const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function ConsultantSchedule({ view, schedules }: { view: View; schedules: ScheduleDay[] }) {
  const { route, numberFormat, old, errors } = view;
  // @section(title) = إدارة المواعيد
  

  return (
  <>
  <div className="py-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                  <h1 className="text-2xl font-bold text-gray-900">⏰ إدارة جدول المواعيد</h1>
                  <p className="text-gray-500 mt-1">حدد أوقات توفرك للجلسات الاستشارية</p>
              </div>
  
              <form action={saveScheduleAction} className="p-6">
                  
                  
  
                  <div className="space-y-4">
                      {DAYS.map((dayName, dayNum) => { const schedule = schedules.find((x) => x.day_of_week === dayNum); const on = Boolean(schedule?.is_available); return (<Fragment key={dayNum}>
                          
                          <div className="flex items-center p-4 bg-gray-50 rounded-xl" {...{ "x-data": `{ on: ${on} }` }}>
                              <div className="w-24">
                                  <label className="flex items-center">
                                      <input type="checkbox" name={`schedule[${dayNum}][available]`} value="1" defaultChecked={on} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 ml-2" {...{ "x-on:change": "on = $event.target.checked" }} />
                                      <span className="font-semibold text-gray-700">{dayName}</span>
                                  </label>
                              </div>
                              <div className="flex-1 flex items-center gap-4 mr-8" id={`day-${dayNum}-inputs`}>
                                  <div className="flex items-center">
                                      <label className="text-sm text-gray-500 ml-2">من</label>
                                      <input type="time" name={`schedule[${dayNum}][start_time]`} defaultValue={schedule ? schedule.start_time : "09:00"} className={`rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 ${on ? "" : "opacity-50"}`} {...{ ":class": "{ 'opacity-50': !on }" }} />
                                  </div>
                                  <div className="flex items-center">
                                      <label className="text-sm text-gray-500 ml-2">إلى</label>
                                      <input type="time" name={`schedule[${dayNum}][end_time]`} defaultValue={schedule ? schedule.end_time : "17:00"} className={`rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 ${on ? "" : "opacity-50"}`} {...{ ":class": "{ 'opacity-50': !on }" }} />
                                  </div>
                              </div>
                          </div>
                      </Fragment>); })}
                  </div>
  
                  <div className="mt-6 flex justify-end">
                      <button type="submit" className="px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition">
                          💾 حفظ التغييرات
                      </button>
                  </div>
              </form>
          </div>
      </div>
  </div>
  
  </>
  
  );
}
