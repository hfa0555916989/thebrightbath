/** Small pure helpers used by the page templates (ported from Blade/PHP helpers). */

/** PHP number_format(): thousands separator "," and "." decimals. */
export function numberFormat(value: number | string | null | undefined, decimals = 0, decPoint = ".", thousands = ","): string {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return "0";
  const [int = "0", frac = ""] = Math.abs(n).toFixed(decimals).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
  return `${n < 0 ? "-" : ""}${grouped}${frac ? decPoint + frac : ""}`;
}

/** Inline `style="a:b; c:d"` → React style object. */
export function cssObject(css: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const declaration of css.split(";")) {
    const index = declaration.indexOf(":");
    if (index < 0) continue;
    const name = declaration.slice(0, index).trim();
    const value = declaration.slice(index + 1).trim();
    if (!name || !value) continue;
    const key = name.startsWith("--") ? name : name.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase());
    out[key] = value;
  }
  return out;
}

/** Public URL of an uploaded file; external URLs pass through (Laravel's storage_asset). */
export function storageAsset(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return "/" + path.replace(/^\/+/, "");
}

/** Laravel's site_image(): admin-set image or the default shipped in public/. */
export function siteImageOf(settings: Record<string, string>, key: string, fallback: string): string {
  const path = settings[key];
  return path ? storageAsset(path) : "/" + fallback.replace(/^\/+/, "");
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

/** `str_replace($word, '<span class=…>$word</span>', e($text))` — the highlighted hero title. */
export function highlightWord(text: string, word: string, className = "text-brand-gold"): string {
  const safe = escapeHtml(text);
  return word ? safe.split(word).join(`<span class="${className}">${word}</span>`) : safe;
}

/** Laravel's Str::limit(): cut at $limit characters and add "...". */
export function strLimit(value: string | null | undefined, limit = 100, end = "..."): string {
  const text = value ?? "";
  return text.length <= limit ? text : text.slice(0, limit).trimEnd() + end;
}
