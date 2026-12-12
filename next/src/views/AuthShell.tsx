import type { ReactNode } from "react";

const TAILWIND_CONFIG = `tailwind.config = {
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1F3A63',
          dark: '#162032',
          gold: '#F8C524',
          goldDeep: '#E5A91F',
          orange: '#F28C28',
          bg: '#F5F7FA',
          text: '#1F2933',
          textMuted: '#6B7280'
        }
      },
      fontFamily: {
        sans: ['Tajawal', 'sans-serif'],
      }
    }
  }
}`;

/** The <html> shell of the sign-in pages (their own light head, like auth/layout.blade.php). */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="robots" content="noindex, nofollow" />
        <script src="https://cdn.tailwindcss.com" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
        <script dangerouslySetInnerHTML={{ __html: TAILWIND_CONFIG }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
