import Link from "next/link";
import type { TreeNode } from "@/server/taxa";
import { rankLabel } from "@/lib/labels";

const italic = (rank: string) => ["GENUS", "SPECIES", "SUBSPECIES"].includes(rank);

function Node({ n, depth }: { n: TreeNode; depth: number }) {
  const label = (
    <span className="flex min-w-0 flex-1 items-baseline gap-2">
      <Link href={`/biodiversidad/${n.id}`} className={`truncate hover:text-forest-700 hover:underline ${italic(n.rank) ? "font-serif italic" : "font-medium"}`}>{n.name}</Link>
      <span className="hidden shrink-0 font-sans text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink-faint sm:inline">{rankLabel[n.rank as keyof typeof rankLabel]}</span>
      {n.isDemo && <span className="demo-badge">DEMO</span>}
      {n.common && <span className="hidden truncate text-xs text-ink-muted md:inline">· {n.common}</span>}
    </span>
  );
  const count = n.articles > 0 && <span className="ml-2 shrink-0 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] text-forest-700" title="Artículos en esta rama">{n.articles}</span>;
  if (!n.children.length) {
    return <li className="flex items-center py-1.5 pl-6">{label}{count}</li>;
  }
  return (
    <li>
      <details open={depth < 2} className="group">
        <summary className="flex cursor-pointer list-none items-center py-1.5 marker:hidden">
          <span className="mr-2 inline-flex h-4 w-4 items-center justify-center rounded border border-line-strong text-[10px] text-ink-muted group-open:rotate-90 transition-transform">▸</span>
          {label}{count}
        </summary>
        <ul className="ml-[7px] border-l border-dashed border-line-strong pl-4">{n.children.map((c) => <Node key={c.id} n={c} depth={depth + 1} />)}</ul>
      </details>
    </li>
  );
}

export function TaxonTree({ roots }: { roots: TreeNode[] }) {
  return <ul className="text-[15px]">{roots.map((r) => <Node key={r.id} n={r} depth={0} />)}</ul>;
}
