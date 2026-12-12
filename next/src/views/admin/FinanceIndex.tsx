// Generated from resources/views/admin/finance/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { FinanceReport } from "@/db/adminFinance";

export function AdminFinanceIndex({ view, report }: { view: View; report: FinanceReport }) {
  const { route, numberFormat } = view;
  const { todayRevenue, monthRevenue, totalRevenue, platformEarnings, commissionRate, recentPayments, consultantEarnings } = report;

  return (
  <>
  <div className="space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar-day text-2xl text-green-600"></i>
                  </div>
                  <div>
                      <p className="text-3xl font-bold text-brand-dark">{numberFormat(todayRevenue)}</p>
                      <p className="text-gray-500">إيرادات اليوم (ر.س)</p>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar-alt text-2xl text-blue-600"></i>
                  </div>
                  <div>
                      <p className="text-3xl font-bold text-brand-dark">{numberFormat(monthRevenue)}</p>
                      <p className="text-gray-500">إيرادات الشهر (ر.س)</p>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-brand-gold/10 rounded-xl flex items-center justify-center">
                      <i className="fas fa-coins text-2xl text-brand-gold"></i>
                  </div>
                  <div>
                      <p className="text-3xl font-bold text-brand-dark">{numberFormat(totalRevenue)}</p>
                      <p className="text-gray-500">إجمالي الإيرادات (ر.س)</p>
                  </div>
              </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-percentage text-2xl text-purple-600"></i>
                  </div>
                  <div>
                      <p className="text-3xl font-bold text-brand-dark">{numberFormat(platformEarnings)}</p>
                      <p className="text-gray-500">أرباح المنصة ({commissionRate}%)</p>
                  </div>
              </div>
          </div>
      </div>
  
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-4">آخر المدفوعات</h3>
              <div className="space-y-3">
                  {recentPayments.length > 0 ? recentPayments.map((payment, index) => (<Fragment key={index}>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                          <p className="font-medium text-brand-dark">{payment.user_name}</p>
                          <p className="text-sm text-gray-500">{payment?.created_at?.format("Y-m-d H:i")}</p>
                      </div>
                      <span className={`font-bold ${payment?.status === "completed" ? "text-green-600" : "text-yellow-600"}`}>
                          {numberFormat(payment?.amount)} ر.س
                      </span>
                  </div>
                  </Fragment>)) : (<>
                  <p className="text-gray-400 text-center py-4">لا توجد مدفوعات</p>
                  </>)}
              </div>
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-brand-dark mb-4">أرباح المستشارين</h3>
              <div className="space-y-3">
                  {consultantEarnings.length > 0 ? consultantEarnings.map((earning, index) => (<Fragment key={index}>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                          <p className="font-medium text-brand-dark">{earning.name}</p>
                          <p className="text-sm text-gray-500">{earning?.sessions_count} جلسة</p>
                      </div>
                      <div className="text-left">
                          <p className="font-bold text-brand-gold">{numberFormat(earning.net_earnings)} ر.س</p>
                          <p className="text-xs text-gray-500">بعد خصم العمولة</p>
                      </div>
                  </div>
                  </Fragment>)) : (<>
                  <p className="text-gray-400 text-center py-4">لا توجد أرباح</p>
                  </>)}
              </div>
          </div>
      </div>
  
      
      <div className="text-center">
          <a href={route("admin.finance.settings")} className="text-brand-gold hover:underline">
              <i className="fas fa-cog ml-1"></i> إعدادات العمولة
          </a>
      </div>
  </div>
  </>
  
  );
}
