import type { ReactNode } from "react";
import { getView } from "./context";
import { analyticsScriptTemplate, cssVarsTemplate, fill, gtagTemplate, menuScriptTemplate, stylesTemplate, tailwindConfigTemplate } from "./public-assets";
import { PublicChrome } from "./PublicChrome";
import { SiteSchema } from "./Schema";

/** The <html> shell of the public site: same head, CDNs and scripts as layouts/public.blade.php. */
export async function PublicShell({ children, hideNewsletter = false }: { children: ReactNode; hideNewsletter?: boolean }) {
  const view = await getView();
  const { setting } = view;

  const values = {
    gaId: setting("ga_id", "G-K7ZEBV8Z8D"),
    cp: setting("color_primary", "#1F3A63"),
    cg: setting("color_gold", "#F8C524"),
    cgd: setting("color_gold_deep", "#E5A91F"),
    cgl: setting("color_gold_light", "#FFD96A"),
    co: setting("color_orange", "#F28C28"),
    cd: setting("color_dark", "#162032"),
    cbg: setting("color_bg", "#F5F7FA"),
    ct: setting("color_text", "#1F2933"),
    ctm: setting("color_text_muted", "#6B7280"),
    cb: setting("color_border", "#E0E6ED"),
    fp: setting("font_primary", "Tajawal"),
    fd: setting("font_display", "Noto Kufi Arabic"),
  };
  const analyticsOn = values.gaId !== "" && values.gaId !== "#";

  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        {analyticsOn ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${values.gaId}`} />
            <script dangerouslySetInnerHTML={{ __html: fill(gtagTemplate, values) }} />
          </>
        ) : null}
        <script src="https://cdn.tailwindcss.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800&family=Noto+Kufi+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
        <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js" />
        <script dangerouslySetInnerHTML={{ __html: fill(tailwindConfigTemplate, values) }} />
        <style dangerouslySetInnerHTML={{ __html: fill(cssVarsTemplate, values) }} />
        <style dangerouslySetInnerHTML={{ __html: stylesTemplate }} />
        <SiteSchema />
      </head>
      <body className="bg-brand-bg text-brand-text font-sans antialiased">
        <PublicChrome view={view} hideNewsletter={hideNewsletter}>
          {children}
        </PublicChrome>
        <script dangerouslySetInnerHTML={{ __html: menuScriptTemplate }} />
        <script dangerouslySetInnerHTML={{ __html: analyticsScriptTemplate }} />
      </body>
    </html>
  );
}
