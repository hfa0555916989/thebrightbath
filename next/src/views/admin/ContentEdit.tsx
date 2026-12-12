// Generated from resources/views/admin/content/edit.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import type { ContentConfig, ContentRow } from "@/db/adminContent";
import { ContentForm } from "./ContentForm";

export function AdminContentEdit({ view, type, config, item }: { view: View; type: string; config: ContentConfig; item: ContentRow }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;

  return (
  <>
  <div className="space-y-6">
      <div className="flex items-center gap-3">
          <a href={route("admin.content.index", { type: type })} className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition">
              <i className="fas fa-arrow-right"></i>
          </a>
          <div>
              <h2 className="text-2xl font-bold text-brand-dark">تعديل: {item?.title}</h2>
              <p className="text-brand-textMuted mt-1">{config.label}</p>
          </div>
      </div>
  
      {Object.keys(errors).length > 0 ? (<>
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl">
              <ul className="list-disc list-inside space-y-1 text-sm">
                  {Object.values(errors).flat().map((error, index) => (<Fragment key={index}>
                      <li>{error}</li>
                  </Fragment>))}
              </ul>
          </div>
      </>) : null}
  
      <form method="POST" action={route("admin.content.update", { type, id: item.id })} encType="multipart/form-data">
          <input type="hidden" name="_method" value="PUT" />
          <ContentForm view={view} type={type} item={item} />
          <div className="flex justify-end gap-3 mt-6">
              <a href={route("admin.content.index", { type: type })} className="px-6 py-3 border border-brand-border rounded-lg text-brand-dark hover:bg-gray-50 transition font-medium">
                  إلغاء
              </a>
              <button type="submit" className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-6 py-3 rounded-lg font-bold hover:bg-brand-goldDeep transition">
                  <i className="fas fa-save"></i> حفظ التعديلات
              </button>
          </div>
      </form>
  </div>
  </>
  
  );
}
