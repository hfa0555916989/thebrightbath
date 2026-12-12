import type { ReactNode } from "react";

const TAILWIND_CONFIG = `tailwind.config = {
    theme: {
        extend: {
            colors: {
                brand: {
                    light: '#f7fafc',
                    DEFAULT: '#1F3A63',
                    dark: '#162032',
                    gold: '#F8C524',
                    goldDeep: '#E5A91F',
                    goldLight: '#FFD96A',
                    orange: '#F28C28',
                    orangeDark: '#E56A1F',
                    navy: '#162032',
                    bg: '#F5F7FA',
                    card: '#FFFFFF',
                    border: '#E0E6ED',
                    text: '#1F2933',
                    textMuted: '#6B7280'
                },
                primary: {
                    50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc', 400: '#38bdf8',
                    500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1', 800: '#075985', 900: '#0c4a6e',
                }
            },
            fontFamily: { sans: ['Tajawal', 'sans-serif'] }
        }
    }
}`;

const STYLES = `::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #162032; }
::-webkit-scrollbar-thumb { background: #3B5B89; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #F8C524; }
.sidebar-scroll::-webkit-scrollbar { width: 4px; }
.sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
.sidebar-scroll::-webkit-scrollbar-thumb { background: #3B5B89; border-radius: 2px; }`;

/** The <html> shell of the consultant panel (layouts/consultant.blade.php: its own head, never indexed). */
export default function ConsultantRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>لوحة تحكم المستشار - الطريق المشرق</title>
        <meta name="robots" content="noindex, nofollow" />
        <script src="https://cdn.tailwindcss.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
        <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js" />
        <script dangerouslySetInnerHTML={{ __html: TAILWIND_CONFIG }} />
        <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      </head>
      <body className="bg-brand-bg font-sans antialiased">{children}</body>
    </html>
  );
}
