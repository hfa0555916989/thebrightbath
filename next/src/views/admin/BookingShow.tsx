// Generated from resources/views/admin/bookings/show.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AdminBooking, BookingTransaction } from "@/db/admin";
import { STATUS_LABELS } from "@/lib/booking/domain";

export function AdminBookingShow({ view, booking, transaction, updateAction }: { view: View; booking: AdminBooking; transaction: BookingTransaction | null; updateAction: (data: FormData) => Promise<void> }) {
  const { route, numberFormat } = view;
  const refundStatus = transaction?.refund_status ?? null;

  return (
  <>
  <div className="space-y-6">
  
      
      <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
              <a href={route("admin.bookings.index")} className="text-sm text-gray-500 hover:text-brand-gold">→ كل الحجوزات</a>
              <h2 className="text-2xl font-bold text-brand-dark mt-1 font-mono">{booking?.booking_number}</h2>
          </div>
          <span className="px-4 py-2 rounded-full text-sm font-bold bg-gray-100 text-gray-700">{booking?.status_label}</span>
      </div>
  
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-brand-dark mb-4">👤 العميل</h3>
              <p className="font-semibold">{booking?.user?.name}</p>
              <p className="text-sm text-gray-500" dir="ltr">{booking?.user?.email}</p>
              <p className="text-sm text-gray-500" dir="ltr">{booking?.user?.phone}</p>
              {booking?.client_notes ? (<>
                  <p className="text-sm text-gray-700 mt-4 bg-gray-50 rounded-lg p-3">{booking?.client_notes}</p>
              </>) : null}
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-brand-dark mb-4">👨‍💼 المستشار</h3>
              <p className="font-semibold">{booking?.consultant?.name}</p>
              <p className="text-sm text-gray-500">{booking?.consultant?.specialization_ar}</p>
              <p className="text-sm text-gray-500" dir="ltr">{booking.consultant_email ?? ""}</p>
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-brand-dark mb-4">📅 الجلسة</h3>
              <dl className="text-sm space-y-2">
                  <div className="flex justify-between"><dt className="text-gray-500">التاريخ</dt><dd>{booking?.formatted_date}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">الوقت</dt><dd>{booking?.formatted_time}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">المدة</dt><dd>{booking?.duration_minutes} دقيقة</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">السعر</dt><dd className="font-bold text-brand-gold">{numberFormat(booking?.price, 2)} ر.س</dd></div>
              </dl>
          </div>
      </div>
  
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-brand-dark mb-4">💳 الدفع</h3>
              <dl className="text-sm space-y-2 mb-6">
                  <div className="flex justify-between"><dt className="text-gray-500">حالة الدفع</dt><dd>{booking?.payment_status_label}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">تاريخ الدفع</dt><dd>{booking?.paid_at?.format("Y-m-d H:i") ?? "—"}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">رقم معاملة البنك</dt><dd className="font-mono" dir="ltr">{transaction?.transaction_id ?? "—"}</dd></div>
                  {transaction?.card_last_four ? (<>
                  <div className="flex justify-between"><dt className="text-gray-500">البطاقة</dt><dd dir="ltr">{transaction?.card_type} •••• {transaction?.card_last_four}</dd></div>
                  </>) : null}
                  <div className="flex justify-between"><dt className="text-gray-500">ربح المستشار / الإدارة</dt><dd>{numberFormat(booking?.consultant_earnings, 2)} / {numberFormat(booking?.admin_earnings, 2)} ر.س</dd></div>
              </dl>
  
              {transaction && transaction?.status === "success" && !["refunded", "processing", "requested"].includes(refundStatus ?? "") ? (<>
                  <form method="POST" action={route("admin.payment-settings.refund", { transaction: transaction.id })} {...{ "x-data": "", "x-on:submit": `if (!confirm('استرداد ${numberFormat(transaction?.amount, 2)} ر.س كاملة إلى بطاقة العميل وإلغاء الحجز؟')) $event.preventDefault()` }}>
                      
                      <button type="submit" className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition">
                          استرداد المبلغ للعميل وإلغاء الحجز
                      </button>
                  </form>
                  {refundStatus === "failed" ? (<>
                      <p className="text-xs text-red-600 mt-2">محاولة استرداد سابقة فشلت عبر البوابة. يمكنك إعادة المحاولة، أو تنفيذه من بوابة التاجر.</p>
                  </>) : null}
              </>) : refundStatus === "refunded" || transaction?.status === "refunded" ? (<>
                  <p className="text-sm text-green-700 bg-green-50 rounded-lg p-3">✓ تم استرداد المبلغ إلى بطاقة العميل.</p>
              </>) : refundStatus === "processing" || refundStatus === "requested" ? (<>
                  <p className="text-sm text-amber-700 bg-amber-50 rounded-lg p-3">طلب الاسترداد قيد المعالجة لدى البنك.</p>
              </>) : booking?.payment_status === "paid" ? (<>
                  <p className="text-sm text-gray-500">لا توجد معاملة بوابة لهذا الحجز؛ أي استرداد يتم يدويًا.</p>
              </>) : null}
          </div>
  
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-brand-dark mb-4">⚙️ تعديل الحجز</h3>
              <form action={updateAction} className="space-y-4">
                  <input type="hidden" name="booking_id" value={booking.id} />
                  
                  
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الحالة</label>
                      <select name="status" defaultValue={booking.status} className="w-full px-4 py-3 border border-gray-200 rounded-lg">
                          {Object.entries(STATUS_LABELS).map(([value, label]) => (<Fragment key={value}>
                              <option value={value}>{label}</option>
                          </Fragment>))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">تغيير الحالة لا يحرك أي مبالغ. للاسترداد استخدم زر الاسترداد.</p>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات</label>
                      <textarea name="consultant_notes" rows={4} className="w-full px-4 py-3 border border-gray-200 rounded-lg" defaultValue={booking.consultant_notes ?? ""} />
                  </div>
                  <button type="submit" className="w-full bg-brand-gold text-brand-dark py-3 rounded-xl font-bold">حفظ</button>
              </form>
          </div>
      </div>
  </div>
  </>
  
  );
}
