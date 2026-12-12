// Generated from resources/views/admin/book-chapters/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ChapterRow } from "@/db/adminAssessments";

export function AdminChaptersIndex({ view, chapters }: { view: View; chapters: ChapterRow[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = فصول الكتاب
  // @section(header) = فصول الكتاب المهني
  

  return (
  <>
  <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">فصول الكتاب المهني</h2>
              <p className="text-brand-textMuted mt-1">إدارة فصول ومحتوى الكتاب</p>
          </div>
          <a href={route("admin.book-chapters.create")} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold text-brand-dark rounded-lg hover:bg-brand-goldDeep transition font-medium">
              <i className="fas fa-plus"></i>
              <span>إضافة فصل جديد</span>
          </a>
      </div>
  
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">إجمالي الفصول</p>
                      <p className="text-3xl font-bold text-brand-dark mt-1">{chapters.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-brand-gold/20 rounded-xl flex items-center justify-center">
                      <i className="fas fa-book text-brand-gold text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">فصول منشورة</p>
                      <p className="text-3xl font-bold text-green-600 mt-1">{chapters.filter((c) => c.is_published).length}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-check-circle text-green-600 text-xl"></i>
                  </div>
              </div>
          </div>
  
          <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
              <div className="flex items-center justify-between">
                  <div>
                      <p className="text-brand-textMuted text-sm">فصول مسودة</p>
                      <p className="text-3xl font-bold text-yellow-600 mt-1">{chapters.filter((c) => !c.is_published).length}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-edit text-yellow-600 text-xl"></i>
                  </div>
              </div>
          </div>
      </div>
  
      
      <div className="bg-white rounded-xl shadow-sm border border-brand-border overflow-hidden">
          <div className="p-6 border-b border-brand-border">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h3 className="text-lg font-bold text-brand-dark">قائمة الفصول</h3>
                  <input type="text" placeholder="بحث في الفصول..." className="px-4 py-2 border border-brand-border rounded-lg text-sm focus:ring-2 focus:ring-brand-gold/20 w-full sm:w-64" />
              </div>
          </div>
          
          <div className="overflow-x-auto">
              <table className="w-full">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">#</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">العنوان</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الوصف</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الحالة</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">المشاهدات</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-brand-textMuted uppercase tracking-wider">الإجراءات</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                      {chapters.length > 0 ? chapters.map((chapter, index) => (<Fragment key={index}>
                      <tr className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-brand-textMuted">{chapter.order}</td>
                          <td className="px-6 py-4">
                              <div className="font-medium text-brand-dark">{chapter.title}</div>
                              {chapter.is_free ? (<>
                                  <span className="text-xs text-green-600 font-medium">مجاني</span>
                              </>) : (<>
                                  <span className="text-xs text-brand-textMuted">مدفوع</span>
                              </>)}
                          </td>
                          <td className="px-6 py-4 text-sm text-brand-textMuted max-w-xs truncate">
                              {chapter.excerpt ?? "—"}
                          </td>
                          <td className="px-6 py-4">
                              {chapter.is_published ? (<>
                                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                      <i className="fas fa-circle text-[6px]"></i> منشور
                                  </span>
                              </>) : (<>
                                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                                      <i className="fas fa-circle text-[6px]"></i> مسودة
                                  </span>
                              </>)}
                          </td>
                          <td className="px-6 py-4 text-sm text-brand-textMuted">—</td>
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                  <a href={route("admin.book-chapters.edit", { book_chapter: chapter.id })} className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center hover:bg-blue-200 transition">
                                      <i className="fas fa-edit text-xs"></i>
                                  </a>
                                  <form action={route("admin.book-chapters.destroy", { book_chapter: chapter.id })} method="POST" {...{ "x-data": "", "x-on:submit": "if (!confirm('هل تريد حذف هذا الفصل؟')) $event.preventDefault()" }}>
                                      <input type="hidden" name="_method" value="DELETE" />
<button type="submit" className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center hover:bg-red-200 transition">
                                          <i className="fas fa-trash text-xs"></i>
                                      </button>
                                  </form>
                              </div>
                          </td>
                      </tr>
                      </Fragment>)) : (<>
                      <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-brand-textMuted">
                              <div className="flex flex-col items-center">
                                  <i className="fas fa-book-open text-4xl text-gray-300 mb-4"></i>
                                  <p className="text-lg font-medium">لا توجد فصول حالياً</p>
                                  <p className="text-sm mb-4">ابدأ بإضافة فصول الكتاب المهني</p>
                                  <a href={route("admin.book-chapters.create")} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold text-brand-dark rounded-lg hover:bg-brand-goldDeep transition">
                                      <i className="fas fa-plus"></i>
                                      <span>إضافة فصل جديد</span>
                                  </a>
                              </div>
                          </td>
                      </tr>
                      </>)}
                  </tbody>
              </table>
          </div>
      </div>
  </div>
  </>
  
  );
}
