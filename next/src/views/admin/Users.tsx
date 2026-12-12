// Generated from resources/views/admin/users/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { UsersPage } from "@/db/admin";
import { firstChar, phpUrlencode } from "@/views/helpers";
import { Pagination } from "@/views/Pagination";

export function AdminUsers({ view, users: page, search = "" }: { view: View; users: UsersPage; search?: string }) {
  const { route } = view;
  const users = page.items;

  return (
  <>
  <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">إدارة المستخدمين</h2>
              <p className="text-brand-textMuted mt-1">قائمة المستخدمين المسجلين في المنصة</p>
          </div>
          <div className="text-sm text-brand-textMuted">
              إجمالي المستخدمين: <span className="font-bold text-brand-dark">{page.total}</span>
          </div>
      </div>
  
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">إجمالي المستخدمين</p>
                      <p className="text-3xl font-bold text-brand-dark mt-1">{page.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                      <i className="fas fa-users text-brand-gold text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">مسجلين اليوم</p>
                      <p className="text-3xl font-bold text-green-600 mt-1">{page.today}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-user-plus text-green-600 text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">هذا الأسبوع</p>
                      <p className="text-3xl font-bold text-blue-600 mt-1">{page.week}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar-week text-blue-600 text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">هذا الشهر</p>
                      <p className="text-3xl font-bold text-purple-600 mt-1">{page.month}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar-alt text-purple-600 text-xl"></i>
                  </div>
              </div>
          </div>
      </div>
  
      
      <div className="bg-white rounded-xl shadow-sm border border-brand-border overflow-hidden">
          <div className="p-6 border-b border-brand-border">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h3 className="text-lg font-bold text-brand-dark">قائمة المستخدمين</h3>
                  <form action="" method="GET" className="flex gap-2">
                      <input type="text" name="search" defaultValue={search} placeholder="بحث بالاسم أو البريد..." className="px-4 py-2 border border-brand-border rounded-lg text-sm focus:ring-2 focus:ring-brand-gold/20 w-64" />
                      <button type="submit" className="px-4 py-2 bg-brand-DEFAULT text-white rounded-lg hover:bg-brand-dark transition">
                          <i className="fas fa-search"></i>
                      </button>
                  </form>
              </div>
          </div>
          
          <div className="overflow-x-auto">
              <table className="w-full">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">#</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">المستخدم</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">البريد</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">النوع</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">تاريخ التسجيل</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الاختبارات</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الإجراءات</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                      {users.length > 0 ? users.map((user, index) => {
                  const attemptsCount = user.attempts_count;
                  const message = `السلام عليكم ${user.name}،\n\nشكراً لتسجيلك في منصة الطريق المشرق! 🌟\n\nهل تحتاج مساعدة في اختيار الاختبار المناسب لك؟ أو لديك أي استفسار؟\n\\ننحن هنا لمساعدتك! 💪`;
                  const encodedMessage = phpUrlencode(message);
                  return (<Fragment key={index}>
                          <tr className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm text-brand-textMuted">{user?.id}</td>
                              <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-brand-gold/20 rounded-full flex items-center justify-center">
                                          <span className="text-brand-gold font-bold">{firstChar(user.name)}</span>
                                      </div>
                                      <div>
                                          <p className="font-medium text-brand-dark">{user?.name}</p>
                                      </div>
                                  </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-brand-textMuted">{user?.email}</td>
                              <td className="px-6 py-4">
                                  {user?.role === "admin" ? (<>
                                      <span className="px-2 py-1 bg-brand-gold/20 text-brand-gold rounded-full text-xs font-medium">مدير</span>
                                  </>) : user?.role === "counselor" ? (<>
                                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">مستشار</span>
                                  </>) : (<>
                                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">عميل</span>
                                  </>)}
                              </td>
                              <td className="px-6 py-4 text-sm text-brand-textMuted">
                                  {user?.created_at?.format("Y/m/d")}
                                  <br />
                                  <span className="text-xs">{user.created_ago}</span>
                              </td>
                              <td className="px-6 py-4 text-sm">
                                  
                                  {attemptsCount > 0 ? (<>
                                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">{attemptsCount} اختبار</span>
                                  </>) : (<>
                                      <span className="text-brand-textMuted">لم يجرِ أي اختبار</span>
                                  </>)}
                              </td>
                              <td className="px-6 py-4">
                                  <div className="flex gap-2">
                                      
                                      
                                      <a href={`https://wa.me/966543494316?text=${encodedMessage}`} target="_blank" className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition" title="تواصل عبر واتساب">
                                          <i className="fab fa-whatsapp"></i>
                                      </a>
                                      
                                      
                                      <a href={`mailto:${user?.email}?subject=رسالة من الطريق المشرق&body=السلام عليكم ${user?.name}،`} className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition" title="إرسال بريد">
                                          <i className="fas fa-envelope"></i>
                                      </a>
                                      
                                      
                                      {attemptsCount > 0 ? (<>
                                          <a href={`${route("admin.attempts.index")}?user=${user?.id}`} className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition" title="عرض الاختبارات">
                                              <i className="fas fa-clipboard-list"></i>
                                          </a>
                                      </>) : null}
                                  </div>
                              </td>
                          </tr>
                      </Fragment>); }) : (<>
                          <tr>
                              <td colSpan={7} className="px-6 py-12 text-center text-brand-textMuted">
                                  <div className="flex flex-col items-center">
                                      <i className="fas fa-users text-4xl text-gray-300 mb-4"></i>
                                      <p className="text-lg font-medium">لا يوجد مستخدمين</p>
                                  </div>
                              </td>
                          </tr>
                      </>)}
                  </tbody>
              </table>
          </div>
  
          {page.lastPage > 1 ? (<>
              <div className="p-6 border-t border-brand-border">
                  <Pagination page={page.page} lastPage={page.lastPage} path={route("admin.users.index")} />
              </div>
          </>) : null}
      </div>
  
      
      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex gap-4">
              <div className="flex-shrink-0">
                  <i className="fab fa-whatsapp text-green-600 text-2xl"></i>
              </div>
              <div>
                  <h4 className="font-bold text-green-800 mb-2">التواصل السريع عبر واتساب</h4>
                  <p className="text-green-700 text-sm mb-3">
                      اضغط على أيقونة الواتساب بجانب كل مستخدم لإرسال رسالة ترحيبية تلقائية تسأله إذا كان يحتاج مساعدة.
                  </p>
                  <p className="text-green-600 text-xs">
                      💡 نصيحة: التواصل السريع مع المستخدمين الجدد يزيد من نسبة إتمام الاختبارات
                  </p>
              </div>
          </div>
      </div>
  </div>
  </>
  
  );
}
