// Generated from resources/views/admin/payment-settings/transactions.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { TransactionView } from "@/db/adminFinance";
import type { Page } from "@/db/consultations";
import { Pagination } from "@/views/Pagination";

export function AdminTransactions({ view, transactions: page, status = "", search = "" }: { view: View; transactions: Page<TransactionView>; status?: string; search?: string }) {
  const { route, numberFormat } = view;
  const transactions = page.items;
  const query = new URLSearchParams({ ...(search && { search }), ...(status && { status }) }).toString();

  return (
  <>
  <div className="min-h-screen bg-gray-50 py-8" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="mb-8">
              <div className="flex items-center justify-between">
                  <div>
                      <h1 className="text-3xl font-bold text-gray-900">سجل المعاملات المالية</h1>
                      <p className="mt-2 text-gray-600">جميع عمليات الدفع عبر بوابة مصرف الراجحي</p>
                  </div>
                  <a href={route("admin.payment-settings.index")} className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition">
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      إعدادات الدفع
                  </a>
              </div>
          </div>
  
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
              <form method="GET" className="flex flex-wrap gap-4 items-end">
                  <div className="flex-1 min-w-[200px]">
                      <label className="block text-sm font-medium text-gray-700 mb-1">بحث</label>
                      <input type="text" name="search" defaultValue={search} placeholder="رقم المعاملة، البريد الإلكتروني..." className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div className="w-48">
                      <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                      <select name="status" defaultValue={status} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500">
                          <option value="">الكل</option>
                          <option value="success">ناجحة</option>
                          <option value="pending">قيد الانتظار</option>
                          <option value="failed">فاشلة</option>
                      </select>
                  </div>
                  <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                      بحث
                  </button>
                  {search !== "" || status !== "" ? (<>
                  <a href={route("admin.payment-settings.transactions")} className="px-4 py-2 text-gray-600 hover:text-gray-900">
                      إعادة تعيين
                  </a>
                  </>) : null}
              </form>
          </div>
  
          {/* Transactions Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {transactions.length === 0 ? (<>
              <div className="p-12 text-center">
                  <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                  </svg>
                  <p className="text-gray-500 text-lg">لا توجد معاملات</p>
              </div>
              </>) : (<>
              <div className="overflow-x-auto">
                  <table className="w-full">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">رقم المعاملة</th>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">Order ID</th>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">المبلغ</th>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">طريقة الدفع</th>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">العميل</th>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">إجراء</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                          {transactions.map((transaction, index) => (<Fragment key={index}>
                          <tr className="hover:bg-gray-50 cursor-pointer" {...{ "x-data": "", "x-on:click": `showDetails(${transaction.id})` }}>
                              <td className="px-6 py-4">
                                  <span className="text-sm font-mono text-gray-900">{transaction?.transaction_id}</span>
                              </td>
                              <td className="px-6 py-4">
                                  <span className="text-sm font-mono text-gray-500">{transaction?.order_id ?? "-"}</span>
                              </td>
                              <td className="px-6 py-4">
                                  <span className="text-sm font-semibold text-gray-900">{numberFormat(transaction?.amount, 2)}</span>
                                  <span className="text-xs text-gray-500">{transaction?.currency}</span>
                              </td>
                              <td className="px-6 py-4">
                                  <div className="flex items-center">
                                      {transaction?.card_type ? (<>
                                      <span className="text-sm text-gray-700">{transaction.card_type ? transaction.card_type.charAt(0).toUpperCase() + transaction.card_type.slice(1) : ""}</span>
                                      {transaction?.card_last_four ? (<>
                                      <span className="text-xs text-gray-400 mr-1">•••• {transaction?.card_last_four}</span>
                                      </>) : null}
                                      </>) : (<>
                                      <span className="text-sm text-gray-500">{transaction?.payment_method ?? "-"}</span>
                                      </>)}
                                  </div>
                              </td>
                              <td className="px-6 py-4">
                                  <div className="text-sm">
                                      {transaction?.customer_email ? (<>
                                      <div className="text-gray-900">{transaction?.customer_email}</div>
                                      </>) : null}
                                      {transaction?.customer_phone ? (<>
                                      <div className="text-gray-500 text-xs">{transaction?.customer_phone}</div>
                                      </>) : null}
                                  </div>
                              </td>
                              <td className="px-6 py-4">
                                  <span className={`px-3 py-1 text-xs font-medium rounded-full 
                                      ${transaction?.status === "success" ? "bg-green-100 text-green-800" : ""}
                                      ${transaction?.status === "pending" ? "bg-yellow-100 text-yellow-800" : ""}
                                      ${transaction?.status === "failed" ? "bg-red-100 text-red-800" : ""}
                                      ${transaction?.status === "refunded" ? "bg-gray-100 text-gray-800" : ""}`}>
                                      {transaction.status_label}
                                  </span>
                              </td>
                              <td className="px-6 py-4">
                                  <div className="text-sm text-gray-900">{transaction?.created_at?.format("Y-m-d")}</div>
                                  <div className="text-xs text-gray-500">{transaction?.created_at?.format("H:i")}</div>
                              </td>
                              <td className="px-6 py-4" {...{ "x-data": "", "x-on:click": "$event.stopPropagation()" }}>
                              {transaction?.status === "success" && !["refunded", "processing", "requested"].includes(transaction.refund_status ?? "") ? (<>
                                  <form method="POST" action={route("admin.payment-settings.refund", { transaction: transaction.id })} {...{ "x-data": "", "x-on:submit": `if (!confirm('استرداد ${numberFormat(transaction?.amount, 2)} ر.س كاملة إلى بطاقة العميل وإلغاء الحجز؟')) $event.preventDefault()` }}>
                                      
                                      <button type="submit" className="text-sm text-red-600 hover:text-red-800 font-medium">استرداد</button>
                                  </form>
                                  </>) : transaction.refund_status === "processing" ? (<>
                                  <span className="text-xs text-amber-600">استرداد قيد المعالجة</span>
                                  </>) : transaction.refund_status === "failed" ? (<>
                                  <span className="text-xs text-red-600">فشل الاسترداد</span>
                                  </>) : null}
                              </td>
                          </tr>
                          </Fragment>))}
                      </tbody>
                  </table>
              </div>
  
              {/* Pagination */}
              <div className="px-6 py-4 border-t border-gray-100">
                  <Pagination page={page.page} lastPage={page.lastPage} path={route("admin.payment-settings.transactions") + (query ? `?${query}` : "")} />
              </div>
              </>)}
          </div>
      </div>
  </div>
  
  {/* Transaction Details Modal */}
  <div id="detailsModal" className="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-auto">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">تفاصيل المعاملة</h3>
              <button {...{ "x-data": "", "x-on:click": "closeModal()" }} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
              </button>
          </div>
          <div id="modalContent" className="p-6">
              {/* Content loaded dynamically */}
          </div>
      </div>
  </div>
  
  <script dangerouslySetInnerHTML={{ __html: `
  function showDetails(id) {
      // For now, just show a simple alert - you can enhance this to show full details
      alert('تفاصيل المعاملة رقم: ' + id);
  }
  
  function closeModal() {
      document.getElementById('detailsModal').classList.add('hidden');
      document.getElementById('detailsModal').classList.remove('flex');
  }
  ` }} />
  </>
  
  );
}
