import Link from "next/link";
import { FileStack, Inbox, CheckCircle2, XCircle, BookOpen, Users, Eye, Clock, ClipboardCheck, AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser, hasRole } from "@/lib/auth/session";
import { editorialStats } from "@/server/stats";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { StatCard } from "@/components/panel/StatCard";
import { StatusBadge } from "@/components/panel/StatusBadge";
import { StatusChart, MonthlyChart } from "@/components/panel/Charts";
import { NotificationsWidget } from "@/components/panel/NotificationsWidget";
import { formatShortDate } from "@/lib/format";
import { articleTypeLabel, reviewStatusLabel } from "@/lib/labels";

export default async function PanelHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const { error } = await searchParams;
  const editor = hasRole(user, "EDITOR");
  const reviewer = hasRole(user, "REVIEWER");

  const [mine, invitations, stats, queue, notifications] = await Promise.all([
    prisma.manuscript.findMany({ where: { submittedById: user.id }, orderBy: { updatedAt: "desc" }, take: 6, select: { id: true, code: true, title: true, status: true, updatedAt: true, type: true } }),
    reviewer
      ? prisma.review.findMany({ where: { reviewerId: user.id, status: { in: ["INVITED", "ACCEPTED"] } }, include: { manuscript: { select: { code: true, title: true } } }, orderBy: { invitedAt: "desc" } })
      : Promise.resolve([]),
    editor ? editorialStats() : Promise.resolve(null),
    editor
      ? prisma.manuscript.findMany({ where: { status: { in: ["SUBMITTED", "EDITORIAL_EVALUATION", "ACCEPTED", "PROOFREADING"] } }, orderBy: { submittedAt: "asc" }, take: 8, select: { id: true, code: true, title: true, status: true, submittedAt: true } })
      : Promise.resolve([]),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  return (
    <div className="space-y-10">
      <PanelTitle title={`Hola, ${user.name.split(" ")[0]}`} subtitle="Resumen de su actividad en HUMBOLDTIANA." />
      {error === "permiso" && <p className="flex items-center gap-2 rounded-md border border-gold-soft bg-gold-faint px-4 py-3 text-sm"><AlertTriangle className="h-4 w-4" />No tiene permisos para acceder a esa sección.</p>}
      {user.isDemo && <p className="rounded-md border border-line bg-white px-4 py-3 text-xs text-ink-muted"><strong className="text-earth-700">Cuenta DEMO.</strong> Los manuscritos, revisiones y estadísticas de este panel son datos ficticios de demostración.</p>}

      <NotificationsWidget initial={notifications.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() }))} />

      {stats && (
        <section aria-labelledby="stats-h">
          <h2 id="stats-h" className="mb-4 font-serif text-xl font-semibold">Indicadores editoriales</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard label="Manuscritos recibidos" value={stats.cards.received} icon={<Inbox className="h-4 w-4" />} />
            <StatCard label="En evaluación o revisión" value={stats.cards.inReview} icon={<FileStack className="h-4 w-4" />} />
            <StatCard label="Aceptados (en producción)" value={stats.cards.accepted} icon={<CheckCircle2 className="h-4 w-4" />} />
            <StatCard label="Rechazados" value={stats.cards.rejected} icon={<XCircle className="h-4 w-4" />} />
            <StatCard label="Artículos publicados" value={stats.cards.published} icon={<BookOpen className="h-4 w-4" />} />
            <StatCard label="Revisores activos" value={stats.cards.activeReviewers} icon={<Users className="h-4 w-4" />} />
            <StatCard label="Visitas / descargas" value={<span className="text-2xl">{stats.cards.views.toLocaleString("es")} / {stats.cards.downloads.toLocaleString("es")}</span>} icon={<Eye className="h-4 w-4" />} />
            <StatCard label="Días promedio de revisión" value={stats.cards.avgReviewDays ?? "—"} icon={<Clock className="h-4 w-4" />} />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="card p-5"><h3 className="mb-3 text-sm font-semibold text-ink-soft">Manuscritos por estado</h3><StatusChart data={stats.byStatus} /></div>
            <div className="card p-5"><h3 className="mb-3 text-sm font-semibold text-ink-soft">Envíos por mes</h3><MonthlyChart data={stats.byMonth} /></div>
          </div>
          <p className="mt-3 text-right text-sm"><Link className="link" href="/panel/estadisticas">Ver todas las estadísticas →</Link></p>
        </section>
      )}

      {editor && (
        <section aria-labelledby="queue-h">
          <h2 id="queue-h" className="mb-4 font-serif text-xl font-semibold">Requieren acción editorial</h2>
          {queue.length === 0 ? <p className="text-sm text-ink-muted">No hay manuscritos pendientes.</p> : (
            <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
              {queue.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-ink-muted">{m.code} · recibido {formatShortDate(m.submittedAt)}</p>
                    <Link href={`/panel/manuscritos/${m.id}`} className="line-clamp-1 font-medium hover:text-forest-700">{m.title}</Link>
                  </div>
                  <StatusBadge status={m.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {reviewer && (
        <section aria-labelledby="rev-h">
          <h2 id="rev-h" className="mb-4 font-serif text-xl font-semibold">Revisiones pendientes</h2>
          {invitations.length === 0 ? <p className="text-sm text-ink-muted">No tiene invitaciones ni revisiones en curso.</p> : (
            <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
              {invitations.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-ink-muted">{r.manuscript.code} · ronda {r.round}{r.dueAt ? ` · plazo ${formatShortDate(r.dueAt)}` : ""}</p>
                    <Link href={`/panel/revisiones/${r.id}`} className="line-clamp-1 font-medium hover:text-forest-700">{r.manuscript.title}</Link>
                  </div>
                  <span className="chip"><ClipboardCheck className="mr-1 h-3 w-3" />{reviewStatusLabel[r.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section aria-labelledby="mine-h">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="mine-h" className="font-serif text-xl font-semibold">Mis manuscritos</h2>
          <Link href="/envio#formulario" className="btn-primary btn-sm">Nuevo envío</Link>
        </div>
        {mine.length === 0 ? (
          <p className="rounded-[3px] border border-dashed border-line-strong bg-white p-6 text-center text-sm text-ink-muted">Aún no ha enviado manuscritos. Revise las <Link className="link" href="/envio">instrucciones para autores</Link>.</p>
        ) : (
          <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
            {mine.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-ink-muted">{m.code} · {articleTypeLabel[m.type]} · actualizado {formatShortDate(m.updatedAt)}</p>
                  <Link href={`/panel/manuscritos/${m.id}`} className="line-clamp-1 font-medium hover:text-forest-700">{m.title}</Link>
                </div>
                <StatusBadge status={m.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
