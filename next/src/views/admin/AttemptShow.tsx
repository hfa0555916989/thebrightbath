// Generated from resources/views/admin/attempts/show.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AttemptRow } from "@/db/adminAssessments";
import { digits } from "@/views/helpers";

export function AdminAttemptShow({
  view,
  attempt,
  counselors,
  updateAction,
  deleteAction,
}: {
  view: View;
  attempt: AttemptRow;
  counselors: { id: number; name: string }[];
  updateAction: (data: FormData) => Promise<void>;
  deleteAction: (data: FormData) => Promise<void>;
}) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  const raw = attempt.scores_json;
  const scores: [string, number][] = raw && typeof raw === "object" ? Object.entries(raw as Record<string, unknown>).map(([k, v]) => [k, Number(v) || 0]) : [];
  const maxScore = Math.max(...scores.map(([, v]) => v)) || 1;
  

  return (
  <>
  <div className="space-y-6">
      
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
              <div className="flex items-center gap-3 mb-2">
                  <a href={route("admin.attempts.index")} className="text-gray-400 hover:text-gray-600">
                      <i className="fas fa-arrow-right"></i>
                  </a>
                  <h1 className="text-2xl font-bold text-gray-900">تفاصيل نتيجة الاختبار #{attempt.id}</h1>
              </div>
              <p className="text-gray-600">{attempt.assessment_name}</p>
          </div>
          <div className="flex gap-2">
              {attempt.client_phone ? (<>
              <a href={`https://wa.me/${digits(attempt.client_phone)}?text=السلام عليكم ${attempt.client_name}، بخصوص نتيجة اختبار ${attempt.assessment_name}`} target="_blank" className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition">
                  <i className="fab fa-whatsapp"></i>
                  <span>تواصل واتساب</span>
              </a>
              </>) : null}
              {attempt.client_email ? (<>
              <a href={`mailto:${attempt.client_email}?subject=نتيجة اختبار ${attempt.assessment_name}`} className="inline-flex items-center gap-2 bg-brand-DEFAULT text-white px-4 py-2 rounded-lg hover:bg-brand-dark transition">
                  <i className="fas fa-envelope"></i>
                  <span>إرسال بريد</span>
              </a>
              </>) : null}
          </div>
      </div>
  
      {flash.success ? (<>
      <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
          {flash.success}
      </div>
      </>) : null}
  
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          
          <div className="lg:col-span-2 space-y-6">
              
              
              <div className="bg-gradient-to-br from-brand-DEFAULT to-brand-dark rounded-2xl p-8 text-white">
                  <div className="text-center">
                      <div className="text-sm uppercase tracking-wider text-brand-gold mb-2">النتيجة</div>
                      <div className="text-6xl font-bold mb-4">{attempt.type_code}</div>
                      {attempt.summary ? (<>
                      <p className="text-gray-300 max-w-xl mx-auto">{attempt.summary}</p>
                      </>) : null}
                  </div>
              </div>
  
              
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-chart-bar text-brand-gold"></i>
                      تفاصيل الدرجات
                  </h3>
                  
                  {scores.length > 0 ? (<>
                  <div className="space-y-4">
                      
                      {scores.map(([dimension, score]) => (<Fragment key={dimension}>
                      <div>
                          <div className="flex justify-between items-center mb-1">
                              <span className="text-gray-700 font-medium">{dimension}</span>
                              <span className="text-brand-DEFAULT font-bold">{score}</span>
                          </div>
                          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-l from-brand-gold to-brand-orange rounded-full transition-all duration-500" style={cssObject(`width: ${(score / maxScore) * 100}%`)}></div>
                          </div>
                      </div>
                      </Fragment>))}
                  </div>
                  </>) : (<>
                  <p className="text-gray-500">لا توجد درجات مسجلة</p>
                  </>)}
              </div>
  
              
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-clipboard-check text-brand-gold"></i>
                      ملاحظات المستشار
                  </h3>
                  
                  <form action={updateAction} className="space-y-4">
                      
                      
                      
                      <div>
                          <label className="block text-sm text-gray-600 mb-2">المستشار المسؤول</label>
                          <select name="counselor_id" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold">
                              <option value="">-- اختر المستشار --</option>
                              {counselors.map((counselor, index) => (<Fragment key={index}>
                              <option value={counselor.id} selected={attempt.counselor_id === counselor.id}>
                                  {counselor.name}
                              </option>
                              </Fragment>))}
                          </select>
                      </div>
                      
                      <div>
                          <label className="block text-sm text-gray-600 mb-2">الحالة</label>
                          <select name="status" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold">
                              <option value="completed" selected={attempt.status === "completed"}>جديد</option>
                              <option value="viewed" selected={attempt.status === "viewed"}>تم الاطلاع</option>
                              <option value="reviewed" selected={attempt.status === "reviewed"}>تمت المراجعة</option>
                          </select>
                      </div>
                      
                      <div>
                          <label className="block text-sm text-gray-600 mb-2">ملاحظات</label>
                          <textarea name="counselor_notes" rows={4} className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-gold focus:border-brand-gold resize-none" placeholder="أضف ملاحظاتك هنا..." defaultValue={attempt.counselor_notes ?? ""}></textarea>
                      </div>
                      
                      <button type="submit" className="w-full bg-brand-gold text-brand-dark py-3 rounded-lg font-bold hover:bg-brand-goldDeep transition">
                          <i className="fas fa-save ml-2"></i>
                          حفظ الملاحظات
                      </button>
                  </form>
              </div>
          </div>
  
          
          <div className="space-y-6">
              
              
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-user text-brand-gold"></i>
                      معلومات العميل
                  </h3>
                  
                  <div className="space-y-4">
                      <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full bg-brand-DEFAULT/10 flex items-center justify-center">
                              <i className="fas fa-user text-2xl text-brand-DEFAULT"></i>
                          </div>
                          <div>
                              <div className="font-bold text-gray-900">{attempt.client_name}</div>
                              <div className="text-sm text-gray-500">
                                  {attempt.has_user ? (<>
                                      <span className="text-green-600"><i className="fas fa-check-circle ml-1"></i> مستخدم مسجل</span>
                                  </>) : (<>
                                      <span className="text-gray-400"><i className="fas fa-user-clock ml-1"></i> زائر</span>
                                  </>)}
                              </div>
                          </div>
                      </div>
                      
                      {attempt.client_email ? (<>
                      <div className="flex items-center gap-3 text-gray-600">
                          <i className="fas fa-envelope w-5 text-gray-400"></i>
                          <a href={`mailto:${attempt.client_email}`} className="hover:text-brand-DEFAULT">{attempt.client_email}</a>
                      </div>
                      </>) : null}
                      
                      {attempt.client_phone ? (<>
                      <div className="flex items-center gap-3 text-gray-600">
                          <i className="fas fa-phone w-5 text-gray-400"></i>
                          <a href={`tel:${attempt.client_phone}`} className="hover:text-brand-DEFAULT" dir="ltr">{attempt.client_phone}</a>
                      </div>
                      </>) : null}
                      
                      <div className="flex items-center gap-3 text-gray-600">
                          <i className="fas fa-globe w-5 text-gray-400"></i>
                          <span>{attempt.ip_address ?? "غير معروف"}</span>
                      </div>
                  </div>
              </div>
  
              
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-clipboard-list text-brand-gold"></i>
                      معلومات الاختبار
                  </h3>
                  
                  <div className="space-y-3">
                      <div className="flex justify-between">
                          <span className="text-gray-500">الاختبار:</span>
                          <span className="text-gray-900 font-medium">{attempt.assessment_name}</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-500">التاريخ:</span>
                          <span className="text-gray-900">{attempt.created_at?.format("Y/m/d")}</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-500">الوقت:</span>
                          <span className="text-gray-900">{attempt.created_at?.format("h:i A")}</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-500">الحالة:</span>
                          {attempt.status === "completed" ? (<>
                              <span className="text-yellow-600">جديد</span>
                          </>) : attempt.status === "viewed" ? (<>
                              <span className="text-blue-600">تم الاطلاع</span>
                          </>) : (<>
                              <span className="text-green-600">تمت المراجعة</span>
                          </>)}
                      </div>
                      {attempt.counselor_name ? (<>
                      <div className="flex justify-between">
                          <span className="text-gray-500">المستشار:</span>
                          <span className="text-gray-900">{attempt.counselor_name}</span>
                      </div>
                      </>) : null}
                  </div>
              </div>
  
              
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-bolt text-brand-gold"></i>
                      إجراءات سريعة
                  </h3>
                  
                  <div className="space-y-2">
                      {attempt.client_phone ? (<>
                      <a href={`https://wa.me/${digits(attempt.client_phone)}`} target="_blank" className="flex items-center gap-3 p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition">
                          <i className="fab fa-whatsapp"></i>
                          <span>تواصل عبر واتساب</span>
                      </a>
                      <a href={`tel:${attempt.client_phone}`} className="flex items-center gap-3 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition">
                          <i className="fas fa-phone"></i>
                          <span>اتصال هاتفي</span>
                      </a>
                      </>) : null}
                      {attempt.client_email ? (<>
                      <a href={`mailto:${attempt.client_email}`} className="flex items-center gap-3 p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition">
                          <i className="fas fa-envelope"></i>
                          <span>إرسال بريد إلكتروني</span>
                      </a>
                      </>) : null}
                      <form action={deleteAction} {...{ "x-data": "", "x-on:submit": "if (!confirm('هل أنت متأكد من حذف هذه النتيجة؟')) $event.preventDefault()" }}>
                          
                          
                          <button type="submit" className="w-full flex items-center gap-3 p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition">
                              <i className="fas fa-trash"></i>
                              <span>حذف النتيجة</span>
                          </button>
                      </form>
                  </div>
              </div>
          </div>
      </div>
  </div>
  </>
  
  );
}
