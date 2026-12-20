import Link from "next/link";
import type { ManuscriptStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser, hasRole } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { StatusBadge } from "@/components/panel/StatusBadge";
import { articleTypeLabel, manuscriptStatusLabel } from "@/lib/labels";
import { formatShortDate, normalizeForSearch } from "@/lib/format";
import { cn } from "@/lib/cn";

type SP = Promise<{ estado?: string; q?: string }>;

export default async function ManuscriptsPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser();
  const editor = hasRole(user, "EDITOR");
  const { estado, q } = await searchParams;
  const status = estado && estado in manuscriptStatusLabel ? (estado as ManuscriptStatus) : undefined;

  const where: Prisma.ManuscriptWhereInput = {
    ...(editor ? {} : { submittedById: user.id }),
    ...(status ? { status } : {}),
  };
  const [rawList, counts] = await Promise.all([
    prisma.manuscript.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { handlingEditor: { select: { name: true } }, _count: { select: { reviews: true } } },
    }),
    prisma.manuscript.groupBy({ by: ["status"], where: editor ? {} : { submittedById: user.id }, _count: true }),
  ]);
  const qNorm = q?.trim() ? normalizeForSearch(q) : null;
  const list = qNorm ? rawList.filter((m) => normalizeForSearch(`${m.title} ${m.code}`).includes(qNorm)) : rawList;
  const total = counts.reduce((n, c) => n + c._count, 0);

  return (
    <div>
      <PanelTitle title={editor ? "Manuscritos" : "Mis manuscritos"} subtitle={editor ? "Todos los envíos recibidos por la revista." : "Siga el estado de sus envíos."} actions={<Link href="/envio#formulario" className="btn-primary btn-sm">Nuevo envío</Link>} />

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/panel/manuscritos" className={cn("chip", !status && "border-forest-600 bg-forest-700 text-paper")}>Todos ({total})</Link>
        {counts.sort((a, b) => Object.keys(manuscriptStatusLabel).indexOf(a.status) - Object.keys(manuscriptStatusLabel).indexOf(b.status)).map((c) => (
          <Link key={c.status} href={`/panel/manuscritos?estado=${c.status}`} className={cn("chip", status === c.status && "border-forest-600 bg-forest-700 text-paper")}>
            {manuscriptStatusLabel[c.status]} ({c._count})
          </Link>
        ))}
      </div>
      <form className="mb-6 flex max-w-md gap-2" role="search">
        {status && <input type="hidden" name="estado" value={status} />}
        <input name="q" defaultValue={q} placeholder="Buscar por título o código HUMB-…" className="input" aria-label="Buscar manuscritos" />
        <button className="btn-secondary">Buscar</button>
      </form>

      {list.length === 0 ? (
        <p className="rounded-[3px] border border-dashed border-line-strong bg-white p-8 text-center text-sm text-ink-muted">No hay manuscritos que coincidan.</p>
      ) : (
        <div className="overflow-x-auto rounded-[3px] border border-line bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line bg-paper text-left text-xs uppercase tracking-wide text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Código</th>
                <th className="px-4 py-3 font-medium">Título</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                {editor && <th className="px-4 py-3 font-medium">Editor</th>}
                {editor && <th className="px-4 py-3 font-medium">Revisiones</th>}
                <th className="px-4 py-3 font-medium">Actualizado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((m) => (
                <tr key={m.id} className="hover:bg-paper/60">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{m.code}{m.isDemo && <span className="ml-1 text-[10px] text-earth-700">DEMO</span>}</td>
                  <td className="px-4 py-3">
                    <Link href={`/panel/manuscritos/${m.id}`} className="line-clamp-2 font-medium hover:text-forest-700">{m.title}</Link>
                    <span className="text-xs text-ink-muted">{articleTypeLabel[m.type]} · v{m.currentVersion}</span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                  {editor && <td className="px-4 py-3 text-xs text-ink-soft">{m.handlingEditor?.name ?? "—"}</td>}
                  {editor && <td className="px-4 py-3 text-center">{m._count.reviews}</td>}
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-muted">{formatShortDate(m.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
