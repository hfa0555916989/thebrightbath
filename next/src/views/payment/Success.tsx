// Generated from resources/views/payment/success.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { carbon, date, escapeHtml, strtotime, type PhpDate } from "@/views/helpers";

export interface PaidTransaction { transaction_id: string; amount: number | string; currency: string; paid_at: PhpDate | null }

export function PaymentSuccess({ view, transaction }: { view: View; transaction?: PaidTransaction | null }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = تمت عملية الدفع بنجاح
  

  return (
  <>
  <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center py-12" dir="rtl">
      <div className="max-w-md w-full mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              
              {/* Success Animation */}
              <div className="relative mb-6">
                  <div className="w-24 h-24 bg-green-100 rounded-full mx-auto flex items-center justify-center animate-pulse">
                      <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full animate-ping"></div>
              </div>
  
              <h1 className="text-2xl font-bold text-gray-900 mb-2">تمت عملية الدفع بنجاح!</h1>
              <p className="text-gray-600 mb-6">شكراً لك، تم استلام الدفعة بنجاح وتأكيد حجزك.</p>
  
              {transaction ? (<>
              <div className="bg-gray-50 rounded-xl p-4 mb-6 text-right">
                  <div className="flex justify-between py-2">
                      <span className="text-gray-500">رقم العملية</span>
                      <span className="font-mono text-sm text-gray-900">{transaction?.transaction_id}</span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-gray-100">
                      <span className="text-gray-500">المبلغ</span>
                      <span className="font-semibold text-gray-900">{numberFormat(transaction?.amount, 2)} {transaction?.currency}</span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-gray-100">
                      <span className="text-gray-500">التاريخ</span>
                      <span className="text-gray-900">{transaction?.paid_at?.format("Y-m-d H:i") ?? carbon()?.format("Y-m-d H:i")}</span>
                  </div>
              </div>
              </>) : null}
  
              <div className="space-y-3">
                  <a href={route("consultations.my-bookings")} className="block w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition">
                      عرض حجوزاتي
                  </a>
                  <a href={route("home")} className="block w-full border border-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-50 transition">
                      العودة للرئيسية
                  </a>
              </div>
  
              {/* Email Notification */}
              <p className="mt-6 text-sm text-gray-500">
                  <svg className="w-4 h-4 inline ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  تم إرسال تأكيد إلى بريدك الإلكتروني
              </p>
          </div>
      </div>
  </div>
  </>
  
  );
}
