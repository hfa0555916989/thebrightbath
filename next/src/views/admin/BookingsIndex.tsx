// Generated from resources/views/admin/bookings/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AdminBooking } from "@/db/admin";
import type { Page } from "@/db/consultations";
import { Pagination } from "@/views/Pagination";
import { twelveHourOf } from "@/views/helpers";

// "pending" never matches a real status (the old template meant pending_approval); kept as it was.
const STATUS_BADGE: Record<string, string> = { confirmed: "bg-green-100 text-green-700", pending: "bg-yellow-100 text-yellow-700", completed: "bg-blue-100 text-blue-700" };

export function AdminBookingsIndex({ view, bookings: page }: { view: View; bookings: Page<AdminBooking> }) {
  const { route, numberFormat } = view;
  const bookings = page.items;

  return (
  <>
  <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
              <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">رقم الحجز</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">العميل</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">المستشار</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">التاريخ والوقت</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">المبلغ</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
                          <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الإجراءات</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                      {bookings.length > 0 ? bookings.map((booking, index) => (<Fragment key={index}>
                      <tr className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-mono text-sm">{booking?.booking_number}</td>
                          <td className="px-6 py-4">
                              <p className="font-semibold text-brand-dark">{booking?.user?.name}</p>
                              <p className="text-sm text-gray-500">{booking?.user?.email}</p>
                          </td>
                          <td className="px-6 py-4">{booking?.consultant?.user?.name ?? "-"}</td>
                          <td className="px-6 py-4">
                              <p>{booking?.booking_date?.format("Y-m-d")}</p>
                              <p className="text-sm text-gray-500">{twelveHourOf(booking.start_time)}</p>
                          </td>
                          <td className="px-6 py-4 font-bold text-brand-gold">{numberFormat(booking?.price)} ر.س</td>
                          <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[booking.status] ?? "bg-gray-100 text-gray-600"}`}>
                                  {booking?.status_label}
                              </span>
                          </td>
                          <td className="px-6 py-4">
                              <a href={route("admin.bookings.show", { booking: booking.id })} className="text-brand-gold hover:underline">
                                  <i className="fas fa-eye"></i>
                              </a>
                          </td>
                      </tr>
                      </Fragment>)) : (<>
                      <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                              <i className="fas fa-calendar text-4xl mb-4"></i>
                              <p>لا توجد حجوزات</p>
                          </td>
                      </tr>
                      </>)}
                  </tbody>
              </table>
          </div>
          {page.lastPage > 1 ? (<>
          <div className="px-6 py-4 border-t"><Pagination page={page.page} lastPage={page.lastPage} path={route("admin.bookings.index")} /></div>
          </>) : null}
      </div>
  </div>
  </>
  
  );
}
