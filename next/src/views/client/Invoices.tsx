// Generated from resources/views/client/invoices.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { PaymentView } from "@/db/client";
import type { Page } from "@/db/consultations";
import { Pagination } from "@/views/Pagination";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime } from "@/views/helpers";

export function ClientInvoices({ view, payments }: { view: View; payments: Page<PaymentView> }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = فواتيري
  

  return (
  <>
  <section className="pt-28 pb-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
              <div className="flex justify-between items-center mb-8">
                  <h1 className="text-3xl font-bold text-brand-dark">فواتيري ومدفوعاتي</h1>
                  <a href={route("client.dashboard")} className="text-brand-gold hover:underline">
                      <i className="fas fa-arrow-right ml-1"></i> العودة
                  </a>
              </div>
  
              {payments.items.length === 0 ? (<>
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <i className="fas fa-file-invoice text-4xl text-gray-400"></i>
                  </div>
                  <h2 className="text-xl font-bold text-gray-600 mb-2">لا توجد فواتير</h2>
                  <p className="text-gray-500">ستظهر هنا جميع مدفوعاتك وفواتيرك</p>
              </div>
              </>) : (<>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <table className="w-full">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">رقم الفاتورة</th>
                              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الوصف</th>
                              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">المبلغ</th>
                              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
                              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">التاريخ</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                          {payments.items.map((payment, index) => (<Fragment key={index}>
                          <tr className="hover:bg-gray-50">
                              <td className="px-6 py-4 font-mono text-sm">{payment.payment_id}</td>
                              <td className="px-6 py-4">
                                  {payment.booking ? (<>
                                      جلسة استشارية مع {payment.booking?.consultant?.user?.name ?? "مستشار"}
                                  </>) : (<>
                                      {payment.description ?? "دفعة"}
                                  </>)}
                              </td>
                              <td className="px-6 py-4 font-bold text-brand-dark">{numberFormat(payment.amount)} {payment.currency}</td>
                              <td className="px-6 py-4">
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium 
                                      {payment.status === "completed" ? (<> bg-green-100 text-green-700
                                      </>) : payment.status === "pending" ? (<> bg-yellow-100 text-yellow-700
                                      </>) : payment.status === "refunded" ? (<> bg-blue-100 text-blue-700
                                      </>) : (<> bg-red-100 text-red-700 </>)}`}>
                                      {payment.status_label}
                                  </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">{payment.created_at?.format("Y-m-d")}</td>
                          </tr>
                          </Fragment>))}
                      </tbody>
                  </table>
              </div>
  
              <div className="mt-6">
                  <Pagination page={payments.page} lastPage={payments.lastPage} path={route("client.invoices")} />
              </div>
              </>)}
          </div>
      </div>
  </section>
  </>
  
  );
}
