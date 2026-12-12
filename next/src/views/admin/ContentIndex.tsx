// Generated from resources/views/admin/content/index.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { escapeHtml } from "@/views/helpers";
import type { ContentConfig, ContentRow } from "@/db/adminContent";

export function AdminContentIndex({ view, type, config, items }: { view: View; type: string; config: ContentConfig; items: ContentRow[] }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;

  return (
  <>
  <div className="space-y-6">
  
      
      <div className="flex items-center justify-between">
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">{config.label}</h2>
              <p className="text-brand-textMuted mt-1">إدارة وترتيب العناصر - اسحب وأفلت لتغيير الترتيب</p>
          </div>
          <a href={route("admin.content.create", { type: type })} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-5 py-2.5 rounded-lg font-bold hover:bg-brand-goldDeep transition">
              <i className="fas fa-plus"></i> إضافة عنصر جديد
          </a>
      </div>
  
      {flash.success ? (<>
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2">
              <i className="fas fa-check-circle"></i> {flash.success}
          </div>
      </>) : null}
  
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-3xl font-bold text-brand-gold">{items.length}</div>
              <div className="text-sm text-brand-textMuted mt-1">إجمالي العناصر</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-3xl font-bold text-green-600">{items.filter((i) => i.isActive).length}</div>
              <div className="text-sm text-brand-textMuted mt-1">نشط</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-3xl font-bold text-red-500">{items.filter((i) => !i.isActive).length}</div>
              <div className="text-sm text-brand-textMuted mt-1">معطّل</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-3xl font-bold text-brand-DEFAULT">{items.filter((i) => i.image !== null).length}</div>
              <div className="text-sm text-brand-textMuted mt-1">بصورة</div>
          </div>
      </div>
  
      {items.length === 0 ? (<>
          <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-inbox text-3xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-bold text-brand-dark mb-2">لا توجد عناصر بعد</h3>
              <p className="text-brand-textMuted mb-4">ابدأ بإضافة العنصر الأول</p>
              <a href={route("admin.content.create", { type: type })} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-5 py-2.5 rounded-lg font-bold hover:bg-brand-goldDeep transition">
                  <i className="fas fa-plus"></i> إضافة الآن
              </a>
          </div>
      </>) : (<>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="w-10 px-4 py-4"></th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">العنصر</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600 hidden md:table-cell">التفاصيل</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">الحالة</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-gray-600">الإجراءات</th>
                      </tr>
                  </thead>
                  <tbody id="sortable-list" className="divide-y divide-gray-100">
                      {items.map((item, index) => (<Fragment key={index}>
                      <tr className="hover:bg-gray-50 transition" data-id={item.id}>
                          
                          <td className="px-4 py-4">
                              <div className="drag-handle cursor-grab text-gray-300 hover:text-gray-500 flex justify-center">
                                  <i className="fas fa-grip-vertical text-lg"></i>
                              </div>
                          </td>
                          
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                  {item.image ? (<>
                                      <img src={item.imageUrl} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                                  </>) : item.icon ? (<>
                                      <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" style={cssObject(`background-color: ${item.color ?? "#F8C524"}20`)}>
                                          <i className={item.icon} style={cssObject(`color: ${item.color ?? "#F8C524"}`)}></i>
                                      </div>
                                  </>) : item.color ? (<>
                                      <div className="w-4 h-12 rounded-full flex-shrink-0" style={cssObject(`background-color: ${item.color}`)}></div>
                                  </>) : null}
                                  <div>
                                      <div className="font-medium text-brand-dark">{item.title}</div>
                                      {item.subtitle ? (<>
                                          <div className="text-sm text-brand-textMuted">{item.subtitle}</div>
                                      </>) : null}
                                  </div>
                              </div>
                          </td>
                          
                          <td className="px-6 py-4 hidden md:table-cell">
                              {item.body ? (<>
                                  <p className="text-sm text-brand-textMuted line-clamp-2 max-w-xs">{item.body}</p>
                              </>) : null}
                              {item.icon ? (<>
                                  <span className="text-xs text-gray-400 font-mono">{item.icon}</span>
                              </>) : null}
                          </td>
                          
                          <td className="px-6 py-4">
                              <form method="POST" action={route("admin.content.toggle", { type, id: item.id })}>
                                  <input type="hidden" name="_method" value="PATCH" />
                                  <button type="submit" className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition
                                      ${item.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-red-100 text-red-600 hover:bg-red-200"}`}>
                                      <i className={`fas fa-${item.isActive ? "eye" : "eye-slash"}`}></i>
                                      {item.isActive ? "نشط" : "معطّل"}
                                  </button>
                              </form>
                          </td>
                          
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                  <a href={route("admin.content.edit", { type, id: item.id })} className="w-9 h-9 rounded-lg bg-brand-gold/20 text-brand-goldDeep flex items-center justify-center hover:bg-brand-gold/30 transition" title="تعديل">
                                      <i className="fas fa-edit"></i>
                                  </a>
                                  <form method="POST" action={route("admin.content.destroy", { type, id: item.id })} {...{ "x-data": "", "x-on:submit": "if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) $event.preventDefault()" }}>
                                      <input type="hidden" name="_method" value="DELETE" />
                                      <button type="submit" className="w-9 h-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200 transition" title="حذف">
                                          <i className="fas fa-trash"></i>
                                      </button>
                                  </form>
                              </div>
                          </td>
                      </tr>
                      </Fragment>))}
                  </tbody>
              </table>
          </div>
      </>)}
  </div>
  
  
  <script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.3/Sortable.min.js"></script>
  <script dangerouslySetInnerHTML={{ __html: `
  const list = document.getElementById('sortable-list');
  if (list) {
      Sortable.create(list, {
          handle: '.drag-handle',
          animation: 150,
          onEnd: function() {
              const ids = [...list.querySelectorAll('tr[data-id]')].map(tr => tr.dataset.id);
              fetch('${escapeHtml(String(route("admin.content.reorder", { type: type })))}', {
                  method: 'POST',
                  headers: {
                      'Content-Type': 'application/json',
                      'X-CSRF-TOKEN': '${escapeHtml(String(""))}'
                  },
                  body: JSON.stringify({ ids })
              });
          }
      });
  }
  ` }} />
  </>
  
  );
}
