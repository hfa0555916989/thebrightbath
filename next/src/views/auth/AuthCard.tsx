// Generated from resources/views/auth/layout.blade.php by scripts/gen-views.mjs, then edited by hand.
import { Fragment, type ReactNode } from "react";
import type { View } from "@/views/context";
import { escapeHtml } from "@/views/helpers";

export function AuthCard({ view, children }: { view: View; children: ReactNode }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
  
  

  return (
  <div className="font-sans antialiased bg-gradient-to-br from-brand-DEFAULT via-brand-dark to-brand-DEFAULT min-h-screen flex items-center justify-center p-4">
  <div className="w-full max-w-md">
          <div className="text-center mb-8">
              <a href={route("home")} className="inline-block">
                  <h1 className="text-3xl font-bold text-white">
                      الطريق <span className="text-brand-gold">المشرق</span>
                  </h1>
              </a>
              <p className="text-gray-300 mt-2">للتدريب والتطوير</p>
          </div>
  
          <div className="bg-white rounded-2xl shadow-2xl p-8">
              {flash.success ? (<>
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-6">
                      <p>{flash.success}</p>
                  </div>
              </>) : null}
  
              {flash.error ? (<>
                  <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-xl mb-6">
                      <p>{flash.error}</p>
                  </div>
              </>) : null}
  
              {Object.keys(errors).length > 0 ? (<>
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6">
                      <ul className="list-disc list-inside">
                          {Object.values(errors).flat().map((error, index) => (<Fragment key={index}>
                              <li>{error}</li>
                          </Fragment>))}
                      </ul>
                  </div>
              </>) : null}
  
              {children}
          </div>
  
          <div className="text-center mt-6">
              <a href={route("login")} className="text-gray-300 hover:text-white transition">
                  <i className="fas fa-arrow-right ml-2"></i>
                  العودة لتسجيل الدخول
              </a>
          </div>
      </div>
  
  </div>
  );
}
