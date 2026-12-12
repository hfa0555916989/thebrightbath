// Generated from resources/views/admin/book-chapters/edit.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ChapterRow } from "@/db/adminAssessments";

export function AdminChapterEdit({ view, chapter }: { view: View; chapter: ChapterRow }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = تعديل الفصل
  // @section(header) = تعديل الفصل
  

  return (
  <>
  <div className="space-y-6">
      
      <div className="flex items-center gap-4">
          <a href={route("admin.book-chapters.index")} className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition">
              <i className="fas fa-arrow-right text-gray-600"></i>
          </a>
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">تعديل الفصل</h2>
              <p className="text-brand-textMuted mt-1">تعديل محتوى وإعدادات الفصل</p>
          </div>
      </div>
  
      
      <form action={route("admin.book-chapters.update", { book_chapter: chapter.id })} method="POST" encType="multipart/form-data" className="space-y-6">
          <input type="hidden" name="_method" value="PUT" />
          
          
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">معلومات الفصل</h3>
                      
                      <div className="space-y-6">
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">عنوان الفصل <span className="text-red-500">*</span></label>
                              <input type="text" name="title" required defaultValue={old("title", String(chapter.title ?? ""))} className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" placeholder="عنوان الفصل" />
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الوصف المختصر</label>
                              <textarea name="description" rows={3} className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20 resize-none" placeholder="وصف مختصر لمحتوى الفصل..." defaultValue={old("description", chapter.excerpt ?? "")}></textarea>
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">محتوى الفصل <span className="text-red-500">*</span></label>
                              <textarea name="content" rows={15} required className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" placeholder="محتوى الفصل..." defaultValue={old("content", chapter.content_html ?? "")}></textarea>
                          </div>
                      </div>
                  </div>
  
                  
                  <div className="lg:hidden">
                      <button type="submit" className="w-full bg-brand-gold text-brand-dark py-3 rounded-lg font-bold hover:bg-brand-goldDeep transition text-lg">
                          <i className="fas fa-save ml-2"></i>حفظ التعديلات
                      </button>
                  </div>
              </div>
  
              
              <div className="space-y-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">إعدادات النشر</h3>
                      
                      <div className="space-y-4">
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الحالة</label>
                              <select name="status" defaultValue={old("status", chapter.is_published ? "published" : "draft")} className="w-full px-4 py-2 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20">
                                  <option value="draft">مسودة</option>
                                  <option value="published">منشور</option>
                              </select>
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">ترتيب الفصل</label>
                              <input type="number" name="order" defaultValue={old("order", String(chapter.order ?? ""))} min={1} className="w-full px-4 py-2 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20" />
                          </div>
  
                          <div>
                              <label className="flex items-center gap-3 cursor-pointer">
                                  <input type="checkbox" name="is_free" className="w-5 h-5 rounded text-brand-gold focus:ring-brand-gold/20" defaultChecked={flash.old ? flash.old.is_free !== undefined : chapter.is_free} />
                                  <span className="text-sm text-brand-dark">فصل مجاني</span>
                              </label>
                          </div>
                      </div>
                  </div>
  
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">صورة الغلاف</h3>
  
                      {chapter.cover ? (<>
                          <div className="mb-4 rounded-xl overflow-hidden border border-brand-border shadow">
                              <img src={chapter.cover_url} alt="صورة الغلاف الحالية" className="w-full object-cover" style={{ maxHeight: "280px" }} />
                          </div>
                          <p className="text-xs text-brand-textMuted mb-3">لاستبدال الصورة اختر صورة جديدة:</p>
                      </>) : null}
  
                      <div className="border-2 border-dashed border-brand-border rounded-lg p-6 text-center" id="cover-drop-zone">
                          <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-3"></i>
                          <p className="text-sm text-brand-textMuted mb-2">اسحب الصورة هنا أو</p>
                          <label className="inline-block px-4 py-2 bg-brand-light text-brand-dark rounded-lg cursor-pointer hover:bg-gray-200 transition">
                              <span>اختر صورة</span>
                              <input type="file" name="cover" accept="image/*" className="hidden" {...{ "x-data": "", "x-on:change": "previewCover($el)" }} />
                          </label>
                          <img id="cover-preview" src="" alt="" className="hidden mt-4 mx-auto rounded-lg max-w-full" style={{ maxHeight: "280px" }} />
                      </div>
                  </div>
  
                  
                  <div className="flex gap-3">
                      <button type="submit" className="flex-1 bg-brand-gold text-brand-dark py-3 rounded-lg font-bold hover:bg-brand-goldDeep transition">
                          <i className="fas fa-save ml-2"></i>
                          حفظ التعديلات
                      </button>
                  </div>
  
                  <button type="button" className="w-full py-3 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition">
                      <i className="fas fa-trash ml-2"></i>
                      حذف الفصل
                  </button>
              </div>
          </div>
      </form>
  </div>
  
  <script dangerouslySetInnerHTML={{ __html: `
  function previewCover(input) {
      if (input.files && input.files[0]) {
          const preview = document.getElementById('cover-preview');
          preview.src = URL.createObjectURL(input.files[0]);
          preview.classList.remove('hidden');
      }
  }
  ` }} />
  </>
  
  );
}
