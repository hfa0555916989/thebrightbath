// Generated from resources/views/admin/payment-settings/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { PaymentStats, TransactionView } from "@/db/adminFinance";
import { route as routeUrl } from "@/lib/routes";
import { escapeHtml } from "@/views/helpers";

/** What the page may show about the gateway row: never the secrets, only whether they are saved. */
export interface GatewayView {
  tranportal_id: string | null;
  has_password: boolean;
  has_resource_key: boolean;
  endpoint_url: string | null;
  support_endpoint_url: string | null;
  is_sandbox: boolean;
  is_active: boolean;
}

export function AdminPaymentSettings({
  view,
  settings,
  transactions,
  stats,
  paymentsRequired,
  adminNotificationEmail,
  supervisorEmail,
  saveGatewayAction,
}: {
  view: View;
  settings: GatewayView | null;
  transactions: TransactionView[];
  stats: PaymentStats;
  paymentsRequired: boolean;
  adminNotificationEmail: string;
  supervisorEmail: string | null;
  saveGatewayAction: (data: FormData) => Promise<void>;
}) {
  const { route, numberFormat, flash, old, errors } = view;

  return (
  <>
  <div className="min-h-screen bg-gray-50 py-8" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="mb-8">
              <div className="flex items-center justify-between">
                  <div>
                      <h1 className="text-3xl font-bold text-gray-900">إعدادات بوابة الدفع</h1>
                      <p className="mt-2 text-gray-600">ربط بوابة الدفع الإلكتروني لمصرف الراجحي (نيوليب)</p>
                  </div>
                  <div className="flex items-center gap-3">
                      <a href={route("admin.payment-settings.transactions")} className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition">
                          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                          </svg>
                          سجل المعاملات
                      </a>
                  </div>
              </div>
          </div>
  
          {/* Booking & notifications */}
          <form action={route("admin.payment-settings.booking-flow")} method="POST" className="bg-white rounded-xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
              
              
              <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-yellow-50">
                  <h2 className="text-xl font-semibold text-gray-900">الحجز والإشعارات</h2>
                  <p className="text-sm text-gray-500">هل يدفع العميل قبل الجلسة، وأين تصل إشعارات الإدارة</p>
              </div>
              <div className="p-6 space-y-6">
                  {errors.admin_notification_email ? (<>
                      <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">{errors.admin_notification_email?.[0]}</div>
                  </>) : null}
  
                  <label className="flex items-start gap-3 cursor-pointer">
                      <input type="hidden" name="payments_required" value="0" />
                      <input type="checkbox" name="payments_required" value="1" defaultChecked={paymentsRequired} className="mt-1 w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                      <span>
                          <span className="block font-medium text-gray-900">الدفع مطلوب قبل الجلسة</span>
                          <span className="block text-sm text-gray-500">
                              مفعّل: بعد موافقة المستشار يدفع العميل عبر بوابة الراجحي، ثم يتأكد الحجز.
                              <br />
                              موقوف: يتأكد الحجز مباشرة بعد موافقة المستشار، بدون دفع، ويصل التأكيد للطرفين. الحجوزات السابقة لا تتغير.
                          </span>
                          <span className={`inline-block mt-2 text-xs font-medium px-2 py-1 rounded ${paymentsRequired ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-800"}`}>
                              الحالة الآن: {paymentsRequired ? "الدفع مطلوب" : "الدفع موقوف"}
                          </span>
                      </span>
                  </label>
  
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">بريد إشعارات الإدارة</label>
                      <input type="email" name="admin_notification_email" dir="ltr" defaultValue={old("admin_notification_email", adminNotificationEmail)} placeholder={supervisorEmail || "admin@example.com"} className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                      <p className="mt-1 text-xs text-gray-500">يصله إشعار بكل طلب حجز جديد.{supervisorEmail ? ` إن تُرك فارغًا يُستخدم ${supervisorEmail}.` : " إن تُرك فارغًا لا تُرسل إشعارات للإدارة."}</p>
                  </div>
  
                  <button type="submit" className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition">
                      حفظ
                  </button>
              </div>
          </form>
  
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center">
                      <div className="p-3 bg-blue-100 rounded-lg">
                          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
                          </svg>
                      </div>
                      <div className="mr-4">
                          <p className="text-sm text-gray-500">إجمالي المعاملات</p>
                          <p className="text-2xl font-bold text-gray-900">{numberFormat(stats.total)}</p>
                      </div>
                  </div>
              </div>
  
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center">
                      <div className="p-3 bg-green-100 rounded-lg">
                          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                      </div>
                      <div className="mr-4">
                          <p className="text-sm text-gray-500">معاملات ناجحة</p>
                          <p className="text-2xl font-bold text-green-600">{numberFormat(stats.successful)}</p>
                      </div>
                  </div>
              </div>
  
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center">
                      <div className="p-3 bg-yellow-100 rounded-lg">
                          <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                      </div>
                      <div className="mr-4">
                          <p className="text-sm text-gray-500">قيد الانتظار</p>
                          <p className="text-2xl font-bold text-yellow-600">{numberFormat(stats.pending)}</p>
                      </div>
                  </div>
              </div>
  
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center">
                      <div className="p-3 bg-emerald-100 rounded-lg">
                          <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                      </div>
                      <div className="mr-4">
                          <p className="text-sm text-gray-500">إجمالي الإيرادات</p>
                          <p className="text-2xl font-bold text-emerald-600">{numberFormat(stats.total_amount, 2)} ر.س</p>
                      </div>
                  </div>
              </div>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Settings Form */}
              <div className="lg:col-span-2">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-blue-50">
                          <h2 className="text-xl font-semibold text-gray-900">بوابة الراجحي (نيوليب)</h2>
                          <p className="text-sm text-gray-500">بيانات الربط التي يرسلها البنك إلى بريدك المسجل، أو تجدها في بوابة التاجر</p>
                      </div>
  
                      <form action={saveGatewayAction} className="p-6 space-y-6" autoComplete="off">
                          
                          
  
                          {flash.error ? (<>
                          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">{flash.error}</div>
                          </>) : null}
                          {Object.keys(errors).length > 0 ? (<>
                          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm space-y-1">
                              {Object.values(errors).flat().map((error, index) => (<Fragment key={index}><p>{error}</p></Fragment>))}
                          </div>
                          </>) : null}
  
                          {/* Tranportal ID */}
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Tranportal ID <span className="text-red-500">*</span>
                              </label>
                              <input type="text" name="tranportal_id" dir="ltr" defaultValue={old("tranportal_id", settings?.tranportal_id ?? "")} className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono" placeholder="مثال: IPAYxxxxxxxxxxx" />
                              <p className="mt-1 text-xs text-gray-500">معرّف الطرفية (Terminal) من بوابة التاجر</p>
                          </div>
  
                          {/* Tranportal Password */}
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Tranportal Password <span className="text-red-500">*</span>
                                  {settings?.has_password ? (<>
                                  <span className="mr-2 text-xs font-normal text-green-600">✓ محفوظة</span>
                                  </>) : null}
                              </label>
                              <div className="relative">
                                  <input type="password" name="tranportal_password" id="tranportal_password" dir="ltr" autoComplete="new-password" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono" placeholder={settings?.has_password ? "اتركه فارغًا للإبقاء على القيمة المحفوظة" : "كلمة مرور الطرفية"} />
                                  <button type="button" {...{ "x-data": "", "x-on:click": "togglePassword('tranportal_password')" }} className="absolute left-3 top-3 text-gray-400 hover:text-gray-600">👁</button>
                              </div>
                          </div>
  
                          {/* Resource Key */}
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Resource Key <span className="text-red-500">*</span>
                                  {settings?.has_resource_key ? (<>
                                  <span className="mr-2 text-xs font-normal text-green-600">✓ محفوظ</span>
                                  </>) : null}
                              </label>
                              <div className="relative">
                                  <input type="password" name="resource_key" id="resource_key" dir="ltr" autoComplete="new-password" maxLength={32} className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono" placeholder={settings?.has_resource_key ? "اتركه فارغًا للإبقاء على القيمة المحفوظة" : "32 حرفًا"} />
                                  <button type="button" {...{ "x-data": "", "x-on:click": "togglePassword('resource_key')" }} className="absolute left-3 top-3 text-gray-400 hover:text-gray-600">👁</button>
                              </div>
                              <p className="mt-1 text-xs text-gray-500">مفتاح التشفير السري (32 حرفًا). لا تشاركه مع أحد.</p>
                          </div>
  
                          {/* Endpoint URL */}
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                  رابط بوابة الدفع (Payment Endpoint) <span className="text-red-500">*</span>
                              </label>
                              <input type="url" name="endpoint_url" dir="ltr" defaultValue={old("endpoint_url", settings?.endpoint_url ?? "")} className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm" placeholder="https://..." />
                              <p className="mt-1 text-xs text-gray-500">رابط "Bank Hosted" الذي يرسله البنك بالبريد. رابط بيئة الاختبار يختلف عن رابط الإنتاج.</p>
                          </div>
  
                          {/* Support Endpoint URL (refund / inquiry) */}
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                  رابط الاسترداد والاستعلام (Tranportal Endpoint)
                              </label>
                              <input type="url" name="support_endpoint_url" dir="ltr" defaultValue={old("support_endpoint_url", settings?.support_endpoint_url ?? "")} className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm" placeholder="https://.../pg/payment/tranportal.htm" />
                              <p className="mt-1 text-xs text-gray-500">يرسله البنك بالبريد. مطلوب لاسترداد المبالغ عند الإلغاء، وللتحقق من الدفعات المعلقة (عميل دفع ثم أغلق الصفحة).</p>
                          </div>
  
                          {/* Mode */}
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">البيئة</label>
                              <div className="flex gap-6">
                                  <label className="flex items-center">
                                      <input type="radio" name="is_sandbox" value="1" defaultChecked={settings?.is_sandbox ?? true} className="text-indigo-600 focus:ring-indigo-500" />
                                      <span className="mr-2 text-sm">🧪 اختبار (UAT)</span>
                                  </label>
                                  <label className="flex items-center">
                                      <input type="radio" name="is_sandbox" value="0" defaultChecked={!(settings?.is_sandbox ?? true)} className="text-indigo-600 focus:ring-indigo-500" />
                                      <span className="mr-2 text-sm">🚀 إنتاج (Live)</span>
                                  </label>
                              </div>
                              <p className="mt-1 text-xs text-gray-500">للتوضيح فقط. البيئة الفعلية يحددها رابط البوابة والبيانات المدخلة.</p>
                          </div>
  
                          {/* Active Toggle */}
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                              <div>
                                  <h3 className="font-medium text-gray-900">تفعيل بوابة الدفع</h3>
                                  <p className="text-sm text-gray-500">عند التفعيل يدفع العملاء عبر صفحة الدفع الآمنة لمصرف الراجحي</p>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                  <input type="checkbox" name="is_active" value="1" defaultChecked={Boolean(settings?.is_active)} className="sr-only peer" />
                                  <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:-translate-x-full peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-0.5 after:right-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all"></div>
                              </label>
                          </div>
  
                          {/* Submit */}
                          <div className="flex gap-3 pt-4">
                              <button type="submit" className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition">
                                  حفظ الإعدادات
                              </button>
                              <button type="button" {...{ "x-data": "", "x-on:click": "testConnection($el)" }} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition">
                                  اختبار الاتصال
                              </button>
                          </div>
                          <p className="text-xs text-gray-500">اختبار الاتصال يستخدم البيانات المحفوظة، فاحفظ أولاً.</p>
                      </form>
                  </div>
              </div>
  
              {/* Help & Info */}
              <div className="space-y-6">
                  {/* URLs for the bank */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                      <h3 className="font-semibold text-gray-900 mb-2">روابط الاستجابة</h3>
                      <p className="text-sm text-gray-600 mb-4">تُرسل تلقائيًا مع كل عملية. إن طلب البنك تسجيلها مسبقًا فهذه هي:</p>
  
                      <p className="text-xs font-medium text-gray-500 mb-1">Response URL (والإشعارات)</p>
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 mb-2">
                          <code className="text-xs text-gray-800 break-all" id="responseUrl" dir="ltr">{routeUrl("payment.neoleap.response")}</code>
                      </div>
                      <button type="button" {...{ "x-data": "", "x-on:click": "copyText('responseUrl')" }} className="mb-4 text-sm text-indigo-600 hover:text-indigo-700">نسخ</button>
  
                      <p className="text-xs font-medium text-gray-500 mb-1">Error URL</p>
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 mb-2">
                          <code className="text-xs text-gray-800 break-all" id="errorUrl" dir="ltr">{routeUrl("payment.neoleap.error")}</code>
                      </div>
                      <button type="button" {...{ "x-data": "", "x-on:click": "copyText('errorUrl')" }} className="text-sm text-indigo-600 hover:text-indigo-700">نسخ</button>
                  </div>
  
                  {/* Setup Guide */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">خطوات الإعداد</h3>
                      <ol className="space-y-3 text-sm text-gray-600 list-decimal pr-5">
                          <li>ادخل <a href="https://digitalpayments.alrajhibank.com.sa/mrchptl/merchant.htm" target="_blank" rel="noopener" className="text-indigo-600 hover:underline">بوابة التاجر</a> وحمّل Tranportal ID وكلمة المرور وResource Key</li>
                          <li>أدخل البيانات ورابط بيئة الاختبار (UAT) ثم احفظ</li>
                          <li>اضغط "اختبار الاتصال"</li>
                          <li>فعّل البوابة ونفّذ دفعة تجريبية كاملة من حساب عميل</li>
                          <li>بعد اعتماد البنك للاختبار: بدّل إلى بيانات ورابط الإنتاج</li>
                      </ol>
                      <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
                          <p className="font-medium text-gray-700 mb-1">بطاقة اختبار (من دليل البنك، لبيئة UAT فقط):</p>
                          <p dir="ltr" className="font-mono">4012 0010 3714 1112 · 12/2027 · CVV 212</p>
                      </div>
                  </div>
  
                  {/* Status */}
                  {settings && settings?.is_active ? (<>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                      <p className="font-medium text-green-800">✓ بوابة الدفع مفعّلة</p>
                      <p className="text-sm text-green-600">{settings?.is_sandbox ? "بيئة الاختبار" : "بيئة الإنتاج"}</p>
                  </div>
                  </>) : (<>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                      <p className="font-medium text-amber-800">بوابة الدفع غير مفعّلة</p>
                      <p className="text-sm text-amber-600">أكمل بيانات الربط ثم فعّل البوابة</p>
                  </div>
                  </>)}
              </div>
          </div>
  
          {/* Recent Transactions */}
          {transactions.length > 0 ? (<>
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900">آخر المعاملات</h3>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">رقم المعاملة</th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">المبلغ</th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">الحالة</th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">التاريخ</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                          {transactions.map((transaction, index) => (<Fragment key={index}>
                          <tr className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm font-mono text-gray-900">{transaction?.transaction_id}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{numberFormat(transaction?.amount, 2)} {transaction?.currency}</td>
                              <td className="px-6 py-4">
                                  <span className={`px-2 py-1 text-xs font-medium rounded-full 
                                      ${transaction?.status === "success" ? "bg-green-100 text-green-800" : ""}
                                      ${transaction?.status === "pending" ? "bg-yellow-100 text-yellow-800" : ""}
                                      ${transaction?.status === "failed" ? "bg-red-100 text-red-800" : ""}`}>
                                      {transaction.status_label}
                                  </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">{transaction?.created_at?.format("Y-m-d H:i")}</td>
                          </tr>
                          </Fragment>))}
                      </tbody>
                  </table>
              </div>
          </div>
          </>) : null}
      </div>
  </div>
  
  <script dangerouslySetInnerHTML={{ __html: `
  function togglePassword(inputId) {
      const input = document.getElementById(inputId);
      input.type = input.type === 'password' ? 'text' : 'password';
  }
  
  function copyText(elementId) {
      const text = document.getElementById(elementId).textContent.trim();
      navigator.clipboard.writeText(text).then(() => alert('تم نسخ الرابط!'));
  }
  
  function testConnection(btn) {
      btn.disabled = true;
      btn.textContent = 'جاري الاختبار...';
  
      fetch('${escapeHtml(String(route("admin.payment-settings.test")))}', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
                  }
      })
      .then(response => response.json())
      .then(data => alert(data.message))
      .catch(() => alert('حدث خطأ في الاتصال'))
      .finally(() => {
          btn.disabled = false;
          btn.textContent = 'اختبار الاتصال';
      });
  }
  ` }} />
  </>
  
  );
}
