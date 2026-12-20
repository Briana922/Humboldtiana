import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { articleTypeLabel } from "@/lib/labels";
import { stripInline } from "@/lib/rich-text";

const statusLabel = { DRAFT: "Borrador", PUBLISHED: "Publicado", RETRACTED: "Retractado" } as const;

export default async function ArticlesAdminPage() {
  await requireUser(["EDITOR_IN_CHIEF"]);
  const articles = await prisma.article.findMany({
    include: { issue: { include: { volume: true } } },
    orderBy: [{ publishedAt: "desc" }, { title: "asc" }],
  });
  return (
    <div>
      <PanelTitle title="Artículos" subtitle="Edite metadatos, paginación, DOI y estado de los artículos." />
      <div className="overflow-x-auto rounded-[3px] border border-line bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-paper text-left text-xs uppercase tracking-wide text-ink-muted">
            <tr><th className="px-4 py-3 font-medium">Título</th><th className="px-4 py-3 font-medium">Número</th><th className="px-4 py-3 font-medium">DOI</th><th className="px-4 py-3 font-medium">Estado</th><th className="px-4 py-3 font-medium">Visitas</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {articles.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3"><Link href={`/panel/articulos/${a.id}`} className="line-clamp-2 font-medium hover:text-forest-700">{stripInline(a.title)}</Link><span className="text-xs text-ink-muted">{articleTypeLabel[a.type]}{a.isDemo ? " · DEMO" : ""}</span></td>
                <td className="whitespace-nowrap px-4 py-3 text-xs">{a.issue ? `Vol. ${a.issue.volume.number} (${a.issue.number})` : "—"}</td>
                <td className="px-4 py-3 font-mono text-xs">{a.doi ?? "—"}{a.doiIsExample && a.doi ? <span className="block text-[10px] text-earth-700">ejemplo, no registrado</span> : null}</td>
                <td className="px-4 py-3"><span className="chip">{statusLabel[a.status]}</span></td>
                <td className="px-4 py-3 text-right">{a.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
