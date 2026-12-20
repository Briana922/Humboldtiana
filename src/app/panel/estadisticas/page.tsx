import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { editorialStats } from "@/server/stats";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { StatCard } from "@/components/panel/StatCard";
import { StatusChart, MonthlyChart, DisciplineChart } from "@/components/panel/Charts";
import { articleTypeLabel } from "@/lib/labels";

export default async function StatsPage() {
  await requireUser(["EDITOR"]);
  const [s, top, byType] = await Promise.all([
    editorialStats(),
    prisma.article.findMany({ where: { status: "PUBLISHED" }, orderBy: { views: "desc" }, take: 5, select: { id: true, title: true, views: true, downloads: true, slug: true } }),
    prisma.article.groupBy({ by: ["type"], where: { status: "PUBLISHED" }, _count: true }),
  ]);
  const c = s.cards;
  const decided = c.accepted + c.published + c.rejected;
  return (
    <div className="space-y-8">
      <PanelTitle title="Estadísticas editoriales" subtitle="Indicadores calculados en tiempo real a partir de la base de datos (incluye datos DEMO)." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        <StatCard label="Manuscritos recibidos" value={c.received} />
        <StatCard label="En evaluación o revisión" value={c.inReview} />
        <StatCard label="Aceptados (producción)" value={c.accepted} />
        <StatCard label="Rechazados" value={c.rejected} />
        <StatCard label="Artículos publicados" value={c.published} />
        <StatCard label="Números publicados" value={c.issuesPublished} />
        <StatCard label="Autores registrados" value={c.authors} />
        <StatCard label="Revisores activos" value={c.activeReviewers} />
        <StatCard label="Visitas a artículos" value={c.views.toLocaleString("es")} />
        <StatCard label="Descargas" value={c.downloads.toLocaleString("es")} />
        <StatCard label="Días promedio de revisión" value={c.avgReviewDays ?? "—"} hint="Desde la invitación hasta el informe" />
        <StatCard label="Tasa de rechazo" value={decided ? `${Math.round((c.rejected / decided) * 100)} %` : "—"} hint="Sobre manuscritos con decisión final" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-5"><h2 className="mb-3 text-sm font-semibold text-ink-soft">Manuscritos por estado</h2><StatusChart data={s.byStatus} /></div>
        <div className="card p-5"><h2 className="mb-3 text-sm font-semibold text-ink-soft">Envíos por mes</h2><MonthlyChart data={s.byMonth} /></div>
        <div className="card p-5"><h2 className="mb-3 text-sm font-semibold text-ink-soft">Artículos publicados por área</h2><DisciplineChart data={s.byDiscipline} /></div>
        <div className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">Artículos más leídos</h2>
          <ol className="space-y-2 text-sm">
            {top.map((a, i) => <li key={a.id} className="flex gap-3"><span className="font-serif text-lg text-forest-700">{i + 1}</span><span className="min-w-0 flex-1"><a href={`/articulos/${a.slug}`} className="line-clamp-2 hover:text-forest-700">{a.title.replace(/\*/g, "")}</a><span className="text-xs text-ink-muted">{a.views} visitas · {a.downloads} descargas</span></span></li>)}
          </ol>
          <h2 className="mb-2 mt-6 text-sm font-semibold text-ink-soft">Publicados por tipo</h2>
          <ul className="flex flex-wrap gap-2">{byType.map((t) => <li key={t.type} className="chip">{articleTypeLabel[t.type]}: {t._count}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
