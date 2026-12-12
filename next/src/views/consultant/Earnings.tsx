// Generated from resources/views/consultant/earnings.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { ClientBooking, PanelConsultant } from "@/db/consultantPanel";
import type { View } from "@/views/context";
import { clock, firstChar } from "@/views/helpers";

export function ConsultantEarnings({ view, consultant, totalEarnings, recentPayments }: { view: View; consultant: PanelConsultant; totalEarnings: number; recentPayments: ClientBooking[] }) {
  const { route, numberFormat, old, errors } = view;
  // @section(title) = تقرير الأرباح
  

  return (
  <>
  <div className="py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">💵 تقرير الأرباح</h1>
              <p className="text-gray-500 mt-1">تتبع أرباحك من الجلسات الاستشارية</p>
          </div>
  
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-l from-green-500 to-green-600 rounded-2xl p-6 text-white">
                  <p className="text-green-100 text-sm">إجمالي الأرباح</p>
                  <p className="text-3xl font-bold mt-2">{numberFormat(totalEarnings, 2)} ر.س</p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <p className="text-gray-500 text-sm">نسبة العمولة</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{100 - Number(consultant.commission_rate ?? 20)}%</p>
                  <p className="text-sm text-gray-400">نسبتك من كل جلسة</p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <p className="text-gray-500 text-sm">سعر الجلسة</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{numberFormat(consultant.price_per_60_min, 0)} ر.س</p>
              </div>
          </div>
  
          {/* Recent Payments */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">📋 آخر المدفوعات</h2>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">العميل</th>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">التاريخ</th>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">قيمة الجلسة</th>
                              <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">أرباحك</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                          {recentPayments.length > 0 ? recentPayments.map((payment, index) => (<Fragment key={index}>
                              <tr className="hover:bg-gray-50">
                                  <td className="py-4 px-6">
                                      <div className="flex items-center">
                                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center ml-3">
                                              <span className="text-primary-600 font-bold text-sm">{firstChar(payment.user?.name)}</span>
                                          </div>
                                          <span className="font-medium text-gray-900">{payment.user?.name}</span>
                                      </div>
                                  </td>
                                  <td className="py-4 px-6 text-gray-600">{payment.booking_date.format("Y/m/d")}</td>
                                  <td className="py-4 px-6 text-gray-600">{numberFormat(payment.price, 2)} ر.س</td>
                                  <td className="py-4 px-6">
                                      <span className="font-semibold text-green-600">{numberFormat(Number(payment.consultant_earnings ?? Number(payment.price) * 0.8), 2)} ر.س</span>
                                  </td>
                              </tr>
                          </Fragment>)) : (<>
                              <tr>
                                  <td colSpan={4} className="py-12 text-center text-gray-500">
                                      <span className="text-4xl block mb-4">💰</span>
                                      لا توجد مدفوعات حتى الآن
                                  </td>
                              </tr>
                          </>)}
                      </tbody>
                  </table>
              </div>
          </div>
      </div>
  </div>
  </>
  
  );
}
