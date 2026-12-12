// Generated from resources/views/admin/finance/settings.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";

export function AdminFinanceSettings({ view, commissionRate, saveAction }: { view: View; commissionRate: number; saveAction: (data: FormData) => Promise<void> }) {
  const { route, flash, old, errors } = view;

  return (
  <>
  <div className="max-w-xl">
      {flash.success ? (<>
      <div className="bg-green-100 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-6">
          {flash.success}
      </div>
      </>) : null}
  
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <form action={saveAction}>
              
              
  
              <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">نسبة العمولة من كل جلسة (%)</label>
                  <input type="number" name="commission_rate" defaultValue={old("commission_rate", String(commissionRate))} min={0} max={100} step={0.1} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold" />
                  {errors.commission_rate?.[0] ? <p className="text-sm text-red-600 mt-1">{errors.commission_rate[0]}</p> : null}
                  <p className="text-sm text-gray-500 mt-1">النسبة التي يحصل عليها الموقع من كل جلسة استشارية</p>
                  {errors.commission_rate ? (<><p className="text-red-500 text-sm mt-1">{errors.commission_rate?.[0]}</p></>) : null}
              </div>
  
              <div className="bg-brand-gold/10 rounded-xl p-4 mb-6">
                  <h4 className="font-bold text-brand-dark mb-2">مثال:</h4>
                  <p className="text-sm text-gray-600">
                      إذا كانت نسبة العمولة {commissionRate}% وسعر الجلسة 100 ر.س:<br />
                      <strong>أرباح المنصة:</strong> {commissionRate} ر.س<br />
                      <strong>أرباح المستشار:</strong> {100 - commissionRate} ر.س
                  </p>
              </div>
  
              <button type="submit" className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                  <i className="fas fa-save ml-2"></i>
                  حفظ الإعدادات
              </button>
          </form>
      </div>
  
      <div className="mt-6">
          <a href={route("admin.finance.index")} className="text-brand-gold hover:underline">
              <i className="fas fa-arrow-right ml-1"></i> العودة للتقارير المالية
          </a>
      </div>
  </div>
  </>
  
  );
}
