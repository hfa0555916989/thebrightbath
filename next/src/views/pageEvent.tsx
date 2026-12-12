/** The per-page Google Analytics event the old pages pushed into @stack('analytics'). */
export function PageViewEvent({ pageTitle, customName }: { pageTitle: string; customName: string }) {
  const script = `document.addEventListener('DOMContentLoaded', function() {
  if (typeof gtag !== 'undefined') {
    gtag('event', 'page_view', { 'page_title': ${JSON.stringify(pageTitle)}, 'page_location': window.location.href, 'custom_page_name': ${JSON.stringify(customName)} });
  }
});`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
