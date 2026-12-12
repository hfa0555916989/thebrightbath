// Generated from resources/views/admin/assessments/edit.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { AssessmentRow } from "@/db/adminAssessments";

export function AdminAssessmentEdit({ view, assessment }: { view: View; assessment: AssessmentRow }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  // @section(title) = تعديل الاختبار
  // @section(header) = تعديل الاختبار
  

  return (
  <>
  <div className="space-y-6">
      
      <div className="flex items-center gap-4">
          <a href={route("admin.assessments.index")} className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition">
              <i className="fas fa-arrow-right text-gray-600"></i>
          </a>
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">تعديل: {assessment.name}</h2>
              <p className="text-brand-textMuted mt-1">تعديل بيانات الاختبار والصورة</p>
          </div>
      </div>
  
      {flash.success ? (<>
      <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl">
          <i className="fas fa-check-circle ml-2"></i>{flash.success}
      </div>
      </>) : null}
  
      <form action={route("admin.assessments.update", { assessment: assessment.id })} method="POST" encType="multipart/form-data" className="space-y-6">
          <input type="hidden" name="_method" value="PUT" />
          
          
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">معلومات الاختبار</h3>
  
                      <div className="space-y-5">
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">اسم الاختبار <span className="text-red-500">*</span></label>
                              <input type="text" name="name" defaultValue={old("name", String(assessment.name ?? ""))} required className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent" />
                              {errors.name?.[0] ? (<> <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p> </>) : null}
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الرابط (Slug)</label>
                              <input type="text" name="slug" defaultValue={old("slug", String(assessment.slug ?? ""))} className="w-full px-4 py-3 border border-brand-border rounded-lg font-mono text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent" dir="ltr" />
                              {errors.slug?.[0] ? (<> <p className="text-red-500 text-sm mt-1">{errors.slug[0]}</p> </>) : null}
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">النوع</label>
                              <select name="type" defaultValue={old("type", assessment.type ?? "")} className="w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent">
                                  <option value="">-- اختر النوع --</option>
                                  <option value="interests">ميول مهنية</option>
                                  <option value="personality">تحليل شخصية</option>
                                  <option value="intelligence">ذكاءات</option>
                                  <option value="values">قيم مهنية</option>
                                  <option value="career">توافق مهني</option>
                              </select>
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الوصف</label>
                              <textarea name="description" rows={4} className="w-full px-4 py-3 border border-brand-border rounded-lg resize-none focus:ring-2 focus:ring-brand-primary focus:border-transparent" defaultValue={old("description", assessment.description ?? "")}></textarea>
                          </div>
                      </div>
                  </div>
  
                  
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">صورة الاختبار</h3>
  
                      {assessment.image ? (<>
                      <div className="mb-4">
                          <p className="text-sm text-brand-textMuted mb-2">الصورة الحالية:</p>
                          <img src={assessment.image_url} alt={assessment.name} className="w-full max-w-sm rounded-xl border border-brand-border shadow-sm object-cover" style={{ maxHeight: "220px" }} />
                      </div>
                      </>) : null}
  
                      <div className="border-2 border-dashed border-brand-border rounded-xl p-6 text-center">
                          <input type="file" name="image" id="image-upload" accept="image/*" className="hidden" {...{ "x-data": "", "x-on:change": "previewImage($el)" }} />
                          <label htmlFor="image-upload" className="cursor-pointer">
                              <i className="fas fa-cloud-upload-alt text-4xl text-brand-textMuted mb-3 block"></i>
                              <p className="text-brand-dark font-medium">اضغط لرفع صورة</p>
                              <p className="text-brand-textMuted text-sm mt-1">PNG, JPG حتى 2MB</p>
                          </label>
                          <img id="image-preview" src="" alt="" className="hidden mt-4 mx-auto rounded-lg max-w-full" style={{ maxHeight: "240px" }} />
                      </div>
                      {errors.image?.[0] ? (<> <p className="text-red-500 text-sm mt-2">{errors.image[0]}</p> </>) : null}
  
                      
                      <div className="pt-4 border-t border-brand-border mt-4">
                          <button type="submit" className="w-full bg-brand-primary text-white py-3 rounded-lg font-bold hover:bg-brand-primaryDark transition text-lg">
                              <i className="fas fa-save ml-2"></i>حفظ التغييرات
                          </button>
                      </div>
                  </div>
              </div>
  
              
              <div className="space-y-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border">
                      <h3 className="text-lg font-bold text-brand-dark mb-6">الإعدادات</h3>
  
                      <div className="space-y-4">
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الحالة</label>
                              <label className="flex items-center gap-3 cursor-pointer">
                                  <input type="hidden" name="is_active" value="0" />
                                  <input type="checkbox" name="is_active" value="1" defaultChecked={assessment.is_active} className="w-5 h-5 rounded text-brand-primary" />
                                  <span className="text-brand-dark">نشط</span>
                              </label>
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الوقت المقدر (دقائق)</label>
                              <input type="number" name="estimated_minutes" min={1} max={120} defaultValue={old("estimated_minutes", String(assessment.estimated_minutes ?? ""))} className="w-full px-4 py-2 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent" />
                          </div>
  
                          <div>
                              <label className="block text-sm font-medium text-brand-dark mb-2">الأيقونة (Font Awesome)</label>
                              <input type="text" name="icon" defaultValue={old("icon", String(assessment.icon ?? ""))} placeholder="مثال: fa-brain" className="w-full px-4 py-2 border border-brand-border rounded-lg font-mono text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent" dir="ltr" />
                              {assessment.icon ? (<>
                              <p className="text-sm text-brand-textMuted mt-1">
                                  معاينة: <i className={`fas ${assessment.icon}`}></i>
                              </p>
                              </>) : null}
                          </div>
                      </div>
                  </div>
  
                  <div className="space-y-3">
                      <button type="submit" className="w-full bg-brand-primary text-white py-3 rounded-lg font-bold hover:bg-brand-primaryDark transition">
                          <i className="fas fa-save ml-2"></i>حفظ التغييرات
                      </button>
                      <a href={route("admin.assessments.questions", { assessment: assessment.id })} className="block text-center py-3 border border-brand-border rounded-lg text-brand-dark hover:bg-gray-50 transition">
                          <i className="fas fa-list-ul ml-2"></i>إدارة الأسئلة
                      </a>
                      <a href={route("admin.assessments.index")} className="block text-center py-3 border border-brand-border rounded-lg text-brand-textMuted hover:bg-gray-50 transition">
                          العودة للقائمة
                      </a>
                  </div>
              </div>
          </div>
      </form>
  </div>
  
  <script dangerouslySetInnerHTML={{ __html: `
  function previewImage(input) {
      if (input.files && input.files[0]) {
          const reader = new FileReader();
          reader.onload = e => {
              const preview = document.getElementById('image-preview');
              preview.src = e.target.result;
              preview.classList.remove('hidden');
          };
          reader.readAsDataURL(input.files[0]);
      }
  }
  ` }} />
  </>
  
  );
}
