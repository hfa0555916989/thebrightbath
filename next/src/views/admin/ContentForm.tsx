import type { View } from "@/views/context";
import type { ContentRow } from "@/db/adminContent";

/** resources/views/admin/content/_form.blade.php */
export function ContentForm({ view, type, item }: { view: View; type: string; item: ContentRow | null }) {
  const { old } = view;
  const input = "w-full px-4 py-3 border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-gold/20";
  const isActive = old("is_active", item ? (item.isActive ? "1" : "0") : "1") !== "0";
  const color = old("color", item?.color ?? "#F8C524");
  const lines = (key: string) => {
    const value = item?.getMeta<unknown>(key, []);
    return Array.isArray(value) ? value.join("\n") : "";
  };
  const imageUrl = item?.image?.startsWith("http") ? item.image : "";

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-brand-border space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-brand-dark mb-2">
            العنوان <span className="text-brand-red">*</span>
          </label>
          <input type="text" name="title" defaultValue={old("title", item?.title ?? "")} required className={input} />
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-dark mb-2">العنوان الفرعي</label>
          <input type="text" name="subtitle" defaultValue={old("subtitle", item?.subtitle ?? "")} className={input} />
          <p className="text-xs text-brand-textMuted mt-1">مثال: المنصب والمدينة للشهادات</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-dark mb-2">النص / الوصف</label>
        <textarea name="body" rows={4} defaultValue={old("body", item?.body ?? "")} className={`${input} resize-none`} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-brand-dark mb-2">أيقونة Font Awesome</label>
          <input type="text" name="icon" defaultValue={old("icon", item?.icon ?? "")} placeholder="fas fa-medal" className={`${input} font-mono`} dir="ltr" />
          <p className="text-xs text-brand-textMuted mt-1">
            أمثلة: fas fa-medal, fas fa-users, fas fa-star{" "}
            <a href="https://fontawesome.com/icons" target="_blank" className="text-brand-gold hover:underline">
              استعرض الأيقونات
            </a>
          </p>
        </div>
        <div {...{ "x-data": `{ c: ${JSON.stringify(color)} }` }}>
          <label className="block text-sm font-medium text-brand-dark mb-2">اللون</label>
          <div className="flex items-center gap-3">
            <input type="color" name="color" defaultValue={color} {...{ "x-model": "c" }} className="w-12 h-12 rounded-lg border border-brand-border cursor-pointer" />
            <input type="text" defaultValue={color} readOnly {...{ "x-model": "c" }} className="flex-1 px-3 py-3 border border-brand-border rounded-lg text-sm font-mono bg-gray-50" />
            <div className="w-12 h-12 rounded-lg border border-brand-border" style={{ background: color }} {...{ ":style": "`background:${c}`" }}></div>
          </div>
        </div>
      </div>

      <div {...{ "x-data": "{ preview: '' }" }}>
        <label className="block text-sm font-medium text-brand-dark mb-2">الصورة</label>
        <div className="flex items-start gap-4">
          <div className="w-36 h-24 bg-gray-100 rounded-xl overflow-hidden border-2 border-dashed border-brand-border flex-shrink-0 flex items-center justify-center">
            {item?.image ? (
              <img src={item.imageUrl} className="w-full h-full object-cover" {...{ ":src": `preview || ${JSON.stringify(item.imageUrl)}` }} />
            ) : (
              <>
                <img className="w-full h-full object-cover" style={{ display: "none" }} {...{ ":src": "preview", "x-show": "preview" }} />
                <i className="fas fa-image text-3xl text-gray-300" {...{ "x-show": "!preview" }}></i>
              </>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <input type="file" name="image" accept="image/*" {...{ "x-on:change": "preview = URL.createObjectURL($event.target.files[0])" }} className="w-full px-4 py-3 border border-brand-border rounded-lg" />
            <p className="text-xs text-brand-textMuted">أو أدخل رابط URL مباشرة:</p>
            <input type="url" name="image_url" defaultValue={old("image_url", imageUrl)} placeholder="https://images.unsplash.com/..." dir="ltr" className="w-full px-4 py-2 border border-brand-border rounded-lg text-sm" />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-dark mb-2">الرابط (اختياري)</label>
        <input type="text" name="link" defaultValue={old("link", item?.link ?? "")} placeholder="assessments.index أو https://..." className={input} dir="ltr" />
      </div>

      {type === "testimonials" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
          <div>
            <label className="block text-sm font-medium text-brand-dark mb-2">التقييم (1-5)</label>
            <input type="number" name="meta_rating" defaultValue={old("meta_rating", String(item?.getMeta("rating", 5) ?? 5))} min={1} max={5} step={0.5} className={input} />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-dark mb-2">حرف الأفاتار</label>
            <input type="text" name="meta_avatar_letter" defaultValue={old("meta_avatar_letter", String(item?.getMeta("avatar_letter") ?? ""))} maxLength={2} className={input} />
            <p className="text-xs text-brand-textMuted mt-1">الحرف الأول من اسم الشخص</p>
          </div>
        </div>
      ) : null}

      {type === "goals" ? (
        <div className="p-4 bg-gray-50 rounded-xl">
          <label className="block text-sm font-medium text-brand-dark mb-2">الأهداف الفرعية (كل هدف في سطر جديد)</label>
          <textarea name="meta_sub_goals" rows={4} defaultValue={old("meta_sub_goals", lines("sub_goals"))} className={`${input} resize-none`} />
        </div>
      ) : null}

      {type === "service-details" ? (
        <div className="p-4 bg-gray-50 rounded-xl">
          <label className="block text-sm font-medium text-brand-dark mb-2">بنود الخدمة (كل بند في سطر جديد)</label>
          <textarea name="meta_items" rows={5} defaultValue={old("meta_items", lines("items"))} className={`${input} resize-none`} />
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="block text-sm font-medium text-brand-dark mb-1">نص الزر</label>
              <input type="text" name="meta_btn_text" defaultValue={old("meta_btn_text", String(item?.getMeta("btn_text") ?? ""))} className="w-full px-3 py-2 border border-brand-border rounded-lg text-sm" />
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
        <input type="hidden" name="is_active" value="0" />
        <input type="checkbox" name="is_active" value="1" id="is_active" defaultChecked={isActive} className="w-5 h-5 rounded border-brand-border text-brand-gold focus:ring-brand-gold" />
        <label htmlFor="is_active" className="text-sm font-medium text-brand-dark cursor-pointer">
          نشط ويظهر في الموقع
        </label>
      </div>
    </div>
  );
}
