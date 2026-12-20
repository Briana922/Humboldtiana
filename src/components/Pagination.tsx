import Link from "next/link";

export function Pagination({ page, pages, params, basePath }: { page: number; pages: number; params: Record<string, string | undefined>; basePath: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
    sp.set("page", String(p));
    return `${basePath}?${sp}`;
  };
  return (
    <nav aria-label="Paginación" className="mt-10 flex items-center justify-center gap-1">
      {page > 1 && <Link href={href(page - 1)} className="btn-secondary btn-sm">← Anterior</Link>}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link key={p} href={href(p)} aria-current={p === page ? "page" : undefined} className={p === page ? "btn-primary btn-sm" : "btn-ghost btn-sm"}>{p}</Link>
      ))}
      {page < pages && <Link href={href(page + 1)} className="btn-secondary btn-sm">Siguiente →</Link>}
    </nav>
  );
}
