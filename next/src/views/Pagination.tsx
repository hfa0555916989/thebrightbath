/** Simple previous / numbered / next links (Laravel's paginator, links keep ?page=N). */
export function Pagination({ page, lastPage, path }: { page: number; lastPage: number; path: string }) {
  if (lastPage <= 1) return null;
  const href = (p: number) => (p === 1 ? path : `${path}${path.includes("?") ? "&" : "?"}page=${p}`);
  const item = "px-4 py-2 rounded-lg border text-sm";
  return (
    <nav role="navigation" aria-label="Pagination Navigation" className="flex items-center justify-center gap-2 flex-wrap">
      {page > 1 ? (
        <a href={href(page - 1)} rel="prev" className={`${item} bg-white text-brand-dark border-gray-200 hover:bg-gray-50`} aria-label="السابق">&rsaquo;</a>
      ) : (
        <span className={`${item} bg-gray-100 text-gray-400 border-gray-200`} aria-disabled="true">&rsaquo;</span>
      )}
      {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) =>
        p === page ? (
          <span key={p} aria-current="page" className={`${item} bg-brand-DEFAULT text-white border-brand-DEFAULT font-bold`}>{p}</span>
        ) : (
          <a key={p} href={href(p)} className={`${item} bg-white text-brand-dark border-gray-200 hover:bg-gray-50`}>{p}</a>
        ),
      )}
      {page < lastPage ? (
        <a href={href(page + 1)} rel="next" className={`${item} bg-white text-brand-dark border-gray-200 hover:bg-gray-50`} aria-label="التالي">&lsaquo;</a>
      ) : (
        <span className={`${item} bg-gray-100 text-gray-400 border-gray-200`} aria-disabled="true">&lsaquo;</span>
      )}
    </nav>
  );
}
