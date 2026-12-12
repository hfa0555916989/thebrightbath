// Generated from resources/views/admin/dashboard.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AdminDashboard } from "@/db/admin";
import { arabicWeekday, carbon } from "@/views/helpers";

export function AdminDashboard({ view, data, now = new Date() }: { view: View; data: AdminDashboard; now?: Date }) {
  const { route, cssObject, numberFormat, user } = view;
  const { totalAttempts, todayAttempts, weekAttempts, monthAttempts, newAttempts, totalUsers, recentAttempts, assessmentStats, topCodes } = data;

  return (
  <>
  <div className="space-y-6">
      
      
      <div className="bg-gradient-to-l from-brand-DEFAULT to-brand-dark rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
              <div>
                  <h1 className="text-2xl font-bold mb-2">مرحباً، {user?.name} 👋</h1>
                  <p className="text-gray-300">إليك نظرة عامة على أداء الموقع</p>
              </div>
              <div className="hidden md:block text-left">
                  <div className="text-sm text-gray-300">{arabicWeekday(now)}</div>
                  <div className="text-2xl font-bold">{carbon(now).format("Y/m/d")}</div>
              </div>
          </div>
      </div>
  
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                      <i className="fas fa-clipboard-list text-brand-gold text-xl"></i>
                  </div>
                  <span className="text-green-500 text-sm">
                      <i className="fas fa-arrow-up"></i>
                  </span>
              </div>
              <div className="text-3xl font-bold text-gray-900">{numberFormat(totalAttempts)}</div>
              <div className="text-gray-500 text-sm">إجمالي الاختبارات</div>
          </div>
  
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar-day text-green-600 text-xl"></i>
                  </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">{numberFormat(todayAttempts)}</div>
              <div className="text-gray-500 text-sm">اليوم</div>
          </div>
  
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar-week text-blue-600 text-xl"></i>
                  </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">{numberFormat(weekAttempts)}</div>
              <div className="text-gray-500 text-sm">هذا الأسبوع</div>
          </div>
  
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-calendar-alt text-purple-600 text-xl"></i>
                  </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">{numberFormat(monthAttempts)}</div>
              <div className="text-gray-500 text-sm">هذا الشهر</div>
          </div>
  
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-bell text-yellow-600 text-xl"></i>
                  </div>
              </div>
              <div className="text-3xl font-bold text-yellow-600">{numberFormat(newAttempts)}</div>
              <div className="text-gray-500 text-sm">جديد (لم تتم المراجعة)</div>
          </div>
  
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-users text-indigo-600 text-xl"></i>
                  </div>
              </div>
              <div className="text-3xl font-bold text-gray-900">{numberFormat(totalUsers)}</div>
              <div className="text-gray-500 text-sm">المستخدمين المسجلين</div>
          </div>
      </div>
  
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="font-bold text-gray-900 flex items-center gap-2">
                      <i className="fas fa-clock text-brand-gold"></i>
                      آخر النتائج
                  </h2>
                  <a href={route("admin.attempts.index")} className="text-brand-DEFAULT text-sm hover:underline">
                      عرض الكل <i className="fas fa-arrow-left mr-1"></i>
                  </a>
              </div>
              <div className="divide-y divide-gray-100">
                  {recentAttempts.length > 0 ? recentAttempts.map((attempt, index) => (<Fragment key={index}>
                  <a href={route("admin.attempts.show", { id: attempt?.id })} className="flex items-center justify-between p-4 hover:bg-gray-50 transition">
                      <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full ${attempt?.status === "completed" ? "bg-yellow-100" : "bg-gray-100"} flex items-center justify-center`}>
                              {attempt?.status === "completed" ? (<>
                                  <i className="fas fa-circle text-yellow-500 text-xs"></i>
                              </>) : (<>
                                  <i className="fas fa-check text-gray-400"></i>
                              </>)}
                          </div>
                          <div>
                              <div className="font-medium text-gray-900">{attempt?.client_name}</div>
                              <div className="text-sm text-gray-500">{attempt?.assessment_name}</div>
                          </div>
                      </div>
                      <div className="text-left">
                          <div className="font-bold text-brand-gold">{attempt?.type_code}</div>
                          <div className="text-xs text-gray-400">{attempt?.created_ago}</div>
                      </div>
                  </a>
                  </Fragment>)) : (<>
                  <div className="p-8 text-center text-gray-500">
                      <i className="fas fa-inbox text-4xl mb-2 text-gray-300"></i>
                      <p>لا توجد نتائج بعد</p>
                  </div>
                  </>)}
              </div>
          </div>
  
          
          <div className="space-y-6">
              
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-chart-pie text-brand-gold"></i>
                      توزيع الاختبارات
                  </h3>
                  <div className="space-y-3">
                      {assessmentStats.length > 0 ? assessmentStats.map((stat, index) => (<Fragment key={index}>
                      
                      <div>
                          <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">{stat?.assessment_name}</span>
                              <span className="text-gray-900 font-medium">{stat?.count}</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-brand-gold rounded-full" style={cssObject(`width: ${totalAttempts > 0 ? Math.round((stat.count / totalAttempts) * 100) : 0}%`)}></div>
                          </div>
                      </div>
                      </Fragment>)) : (<>
                      <p className="text-gray-500 text-sm">لا توجد بيانات</p>
                      </>)}
                  </div>
              </div>
  
              
              {topCodes.length > 0 ? (<>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-trophy text-brand-gold"></i>
                      أكثر أكواد هولاند شيوعاً
                  </h3>
                  <div className="space-y-2">
                      {topCodes.map((code, index) => (<Fragment key={index}>
                      <div className={`flex items-center justify-between p-2 ${index === 0 ? "bg-brand-gold/10 rounded-lg" : ""}`}>
                          <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-brand-DEFAULT text-white text-xs flex items-center justify-center">
                                  {index + 1}
                              </span>
                              <span className="font-bold text-gray-900">{code?.type_code}</span>
                          </div>
                          <span className="text-gray-500">{code?.count} مرة</span>
                      </div>
                      </Fragment>))}
                  </div>
              </div>
              </>) : null}
  
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i className="fas fa-link text-brand-gold"></i>
                      روابط سريعة
                  </h3>
                  <div className="space-y-2">
                      <a href={route("admin.attempts.index")} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                          <i className="fas fa-clipboard-list text-brand-DEFAULT"></i>
                          <span>جميع النتائج</span>
                      </a>
                      <a href={route("admin.attempts.index", { status: "completed" })} className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition">
                          <i className="fas fa-bell text-yellow-600"></i>
                          <span>النتائج الجديدة</span>
                          {newAttempts > 0 ? (<>
                          <span className="mr-auto bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full">{newAttempts}</span>
                          </>) : null}
                      </a>
                      <a href={route("home")} target="_blank" className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                          <i className="fas fa-external-link-alt text-gray-600"></i>
                          <span>زيارة الموقع</span>
                      </a>
                  </div>
              </div>
          </div>
      </div>
  </div>
  </>
  
  );
}
