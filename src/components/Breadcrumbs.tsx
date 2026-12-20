import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="mb-6 overflow-x-auto">
      <ol className="flex items-center gap-1 whitespace-nowrap text-xs text-ink-muted">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 text-ink-faint" aria-hidden />}
            {it.href ? <Link href={it.href} className="hover:text-forest-700 hover:underline">{it.label}</Link> : <span aria-current="page" className="max-w-[40ch] truncate text-ink-soft">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
