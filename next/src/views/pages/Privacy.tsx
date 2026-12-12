// Generated from resources/views/pages/privacy.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";

export function Privacy({ view }: { view: View }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors, previousUrl } = view;
  // @section(title) = سياسة الخصوصية
  

  return (
  <>
  <div className="min-h-screen bg-gradient-to-br from-brand-bg to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-10">
              <h1 className="text-3xl md:text-4xl font-bold text-brand-dark mb-4">سياسة الخصوصية</h1>
              <p className="text-gray-500">آخر تحديث: 12 ديسمبر 2025</p>
          </div>
  
          
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10">
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">🔒</span>
                      مقدمة
                  </h2>
                  <p className="text-gray-700 leading-relaxed">
                      في <strong>"الطريق المشرق للتدريب والتطوير"</strong>، نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. توضح هذه السياسة كيفية جمع واستخدام وحماية معلوماتك عند استخدام منصتنا.
                  </p>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">📊</span>
                      البيانات التي نجمعها
                  </h2>
                  <div className="space-y-4 text-gray-700">
                      <div className="bg-gray-50 p-4 rounded-xl">
                          <h3 className="font-semibold mb-2 text-brand-DEFAULT">1. البيانات الشخصية</h3>
                          <ul className="list-disc list-inside space-y-1 mr-4">
                              <li>الاسم الكامل</li>
                              <li>البريد الإلكتروني</li>
                              <li>رقم الهاتف</li>
                              <li>معلومات الدفع (تُعالج بشكل آمن عبر مزودي الخدمة)</li>
                          </ul>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl">
                          <h3 className="font-semibold mb-2 text-brand-DEFAULT">2. بيانات الاستخدام</h3>
                          <ul className="list-disc list-inside space-y-1 mr-4">
                              <li>نتائج الاختبارات المهنية</li>
                              <li>سجل الجلسات الاستشارية</li>
                              <li>سجل التصفح داخل المنصة</li>
                              <li>عنوان IP والموقع التقريبي</li>
                              <li>نوع الجهاز والمتصفح</li>
                          </ul>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl">
                          <h3 className="font-semibold mb-2 text-brand-DEFAULT">3. ملفات تعريف الارتباط (Cookies)</h3>
                          <p>نستخدم ملفات تعريف الارتباط لتحسين تجربتك وتذكر تفضيلاتك. يمكنك التحكم في إعدادات الكوكيز من متصفحك.</p>
                      </div>
                  </div>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">⚙️</span>
                      كيف نستخدم بياناتك
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-brand-gold/10 p-4 rounded-xl">
                          <h3 className="font-semibold mb-2 flex items-center gap-2">
                              <span className="text-brand-gold">✓</span> تقديم الخدمات
                          </h3>
                          <p className="text-gray-600 text-sm">إدارة حسابك وتقديم الاختبارات والاستشارات</p>
                      </div>
                      <div className="bg-brand-gold/10 p-4 rounded-xl">
                          <h3 className="font-semibold mb-2 flex items-center gap-2">
                              <span className="text-brand-gold">✓</span> التواصل معك
                          </h3>
                          <p className="text-gray-600 text-sm">إرسال إشعارات الحجز والتأكيدات والتحديثات</p>
                      </div>
                      <div className="bg-brand-gold/10 p-4 rounded-xl">
                          <h3 className="font-semibold mb-2 flex items-center gap-2">
                              <span className="text-brand-gold">✓</span> تحسين الخدمات
                          </h3>
                          <p className="text-gray-600 text-sm">تحليل الاستخدام لتطوير وتحسين منصتنا</p>
                      </div>
                      <div className="bg-brand-gold/10 p-4 rounded-xl">
                          <h3 className="font-semibold mb-2 flex items-center gap-2">
                              <span className="text-brand-gold">✓</span> الأمان والحماية
                          </h3>
                          <p className="text-gray-600 text-sm">حماية حسابك ومنع الاحتيال والأنشطة المشبوهة</p>
                      </div>
                  </div>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">🤝</span>
                      مشاركة البيانات
                  </h2>
                  <div className="text-gray-700 space-y-4">
                      <p><strong>نحن لا نبيع بياناتك الشخصية.</strong> قد نشارك معلوماتك فقط في الحالات التالية:</p>
                      <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                          <div className="flex items-start gap-3">
                              <span className="w-6 h-6 bg-brand-DEFAULT text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">1</span>
                              <div>
                                  <strong>المستشارون:</strong> عند حجز جلسة، يُشارك اسمك ومعلومات التواصل مع المستشار المختار.
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <span className="w-6 h-6 bg-brand-DEFAULT text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">2</span>
                              <div>
                                  <strong>مزودو الخدمات:</strong> بوابات الدفع، خدمات الاستضافة، وخدمات البريد الإلكتروني.
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <span className="w-6 h-6 bg-brand-DEFAULT text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">3</span>
                              <div>
                                  <strong>المتطلبات القانونية:</strong> عند وجود أمر قضائي أو طلب من جهة حكومية مختصة.
                              </div>
                          </div>
                      </div>
                  </div>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">🛡️</span>
                      حماية البيانات
                  </h2>
                  <div className="text-gray-700">
                      <p className="mb-4">نتخذ إجراءات أمنية صارمة لحماية بياناتك:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex items-center gap-2 bg-green-50 p-3 rounded-lg">
                              <i className="fas fa-lock text-green-600"></i>
                              <span>تشفير SSL لجميع البيانات</span>
                          </div>
                          <div className="flex items-center gap-2 bg-green-50 p-3 rounded-lg">
                              <i className="fas fa-server text-green-600"></i>
                              <span>خوادم آمنة ومحمية</span>
                          </div>
                          <div className="flex items-center gap-2 bg-green-50 p-3 rounded-lg">
                              <i className="fas fa-user-shield text-green-600"></i>
                              <span>صلاحيات وصول محدودة</span>
                          </div>
                          <div className="flex items-center gap-2 bg-green-50 p-3 rounded-lg">
                              <i className="fas fa-sync-alt text-green-600"></i>
                              <span>تحديثات أمنية دورية</span>
                          </div>
                      </div>
                  </div>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">👤</span>
                      حقوقك
                  </h2>
                  <div className="text-gray-700">
                      <p className="mb-4">لديك الحقوق التالية فيما يتعلق ببياناتك الشخصية:</p>
                      <div className="space-y-3">
                          <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl">
                              <span className="text-brand-gold text-xl">📋</span>
                              <div>
                                  <strong>حق الوصول:</strong> طلب نسخة من بياناتك الشخصية المحفوظة لدينا.
                              </div>
                          </div>
                          <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl">
                              <span className="text-brand-gold text-xl">✏️</span>
                              <div>
                                  <strong>حق التصحيح:</strong> طلب تصحيح أي بيانات غير دقيقة.
                              </div>
                          </div>
                          <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl">
                              <span className="text-brand-gold text-xl">🗑️</span>
                              <div>
                                  <strong>حق الحذف:</strong> طلب حذف حسابك وبياناتك (مع مراعاة المتطلبات القانونية).
                              </div>
                          </div>
                          <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl">
                              <span className="text-brand-gold text-xl">🚫</span>
                              <div>
                                  <strong>حق الاعتراض:</strong> الاعتراض على استخدام بياناتك لأغراض تسويقية.
                              </div>
                          </div>
                      </div>
                  </div>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">📁</span>
                      الاحتفاظ بالبيانات
                  </h2>
                  <div className="text-gray-700 space-y-3">
                      <p>نحتفظ ببياناتك طالما كان حسابك نشطاً أو حسب الحاجة لتقديم الخدمات.</p>
                      <div className="bg-gray-50 p-4 rounded-xl">
                          <ul className="space-y-2">
                              <li>• <strong>بيانات الحساب:</strong> طوال فترة نشاط الحساب + 3 سنوات بعد الإغلاق.</li>
                              <li>• <strong>نتائج الاختبارات:</strong> طوال فترة نشاط الحساب.</li>
                              <li>• <strong>سجلات المعاملات:</strong> 7 سنوات (متطلبات قانونية).</li>
                              <li>• <strong>سجلات الجلسات:</strong> 5 سنوات من تاريخ الجلسة.</li>
                          </ul>
                      </div>
                  </div>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">👶</span>
                      خصوصية الأطفال
                  </h2>
                  <p className="text-gray-700">
                      خدماتنا موجهة للأشخاص الذين تبلغ أعمارهم 18 عاماً أو أكثر. لا نجمع عن قصد بيانات من الأطفال دون سن 18 عاماً بدون موافقة ولي الأمر. إذا علمنا بجمع بيانات طفل بدون موافقة، سنقوم بحذفها فوراً.
                  </p>
              </section>
  
              
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">🔄</span>
                      تحديثات السياسة
                  </h2>
                  <p className="text-gray-700">
                      قد نقوم بتحديث هذه السياسة من وقت لآخر. سنخطرك بأي تغييرات جوهرية عبر البريد الإلكتروني أو إشعار على المنصة. ننصح بمراجعة هذه الصفحة دورياً.
                  </p>
              </section>
  
              
              <section className="bg-brand-DEFAULT/5 rounded-xl p-6">
                  <h2 className="text-xl font-bold text-brand-DEFAULT mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">📧</span>
                      تواصل معنا
                  </h2>
                  <p className="text-gray-700 mb-4">
                      لأي استفسارات حول سياسة الخصوصية أو لممارسة حقوقك، تواصل معنا:
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                      <div className="flex items-center gap-2 text-gray-600">
                          <i className="fas fa-envelope text-brand-gold"></i>
                          <span>cs@thebrightbath.com</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                          <i className="fas fa-globe text-brand-gold"></i>
                          <span>thebrightbath.com</span>
                      </div>
                  </div>
              </section>
          </div>
  
          
          <div className="text-center mt-8">
              <a href={previousUrl} className="inline-flex items-center gap-2 text-brand-DEFAULT hover:text-brand-gold transition">
                  <i className="fas fa-arrow-right"></i>
                  العودة للصفحة السابقة
              </a>
          </div>
      </div>
  </div>
  </>
  
  );
}
