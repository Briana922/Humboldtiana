import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { RespondInvitation, ReportForm } from "@/components/panel/ReviewActions";
import { articleTypeLabel, disciplineLabel, fileKindLabel, recommendationLabel, reviewStatusLabel } from "@/lib/labels";
import { formatBytes, formatDate } from "@/lib/format";
import { disciplineList, strList } from "@/lib/json";

const REVIEWER_FILES = ["MANUSCRIPT", "REVISION", "FIGURE", "SUPPLEMENTARY", "RESPONSE_LETTER"] as const;

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["REVIEWER"]);
  const { id } = await params;
  const review = await prisma.review.findUnique({
    where: { id },
    include: {
      files: true,
      manuscript: {
        // Sin datos de autores: revisión doble ciego.
        select: { id: true, code: true, title: true, type: true, abstract: true, keywords: true, disciplines: true, round: true, currentVersion: true, isDemo: true,
          files: { where: { kind: { in: [...REVIEWER_FILES] } }, orderBy: { createdAt: "asc" } },
          revisions: { orderBy: { version: "asc" }, select: { id: true, version: true, responseLetter: true, createdAt: true } } },
      },
    },
  });
  if (!review || review.reviewerId !== user.id) notFound();
  const m = review.manuscript;
  const canSee = review.status === "ACCEPTED" || review.status === "SUBMITTED";

  return (
    <div>
      <p className="mb-2 text-sm"><Link className="link" href="/panel/revisiones">← Mis revisiones</Link></p>
      <PanelTitle
        title={m.title}
        subtitle={<span className="font-mono text-xs">{m.code} · {articleTypeLabel[m.type]} · ronda {review.round} · {reviewStatusLabel[review.status]}{m.isDemo ? " · DEMO" : ""}</span>}
      />
      <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <p className="rounded-md border border-line bg-paper px-4 py-3 text-sm text-ink-muted">Revisión doble ciego: no se muestran los nombres ni las afiliaciones de los autores. Trate el manuscrito como confidencial.</p>
          <section>
            <h2 className="mb-2 font-serif text-lg font-semibold">Resumen</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{m.abstract}</p>
            <p className="mt-3 flex flex-wrap gap-1.5">{strList(m.keywords).map((k) => <span key={k} className="chip">{k}</span>)}</p>
            <p className="mt-2 text-xs text-ink-muted">Áreas: {disciplineList(m.disciplines).map((d) => disciplineLabel[d]).join(", ")}</p>
          </section>
          <section>
            <h2 className="mb-2 font-serif text-lg font-semibold">Archivos para revisión</h2>
            {!canSee ? <p className="text-sm text-ink-muted">Acepte la invitación para acceder a los archivos.</p> : m.files.length === 0 ? <p className="text-sm text-ink-muted">Sin archivos.</p> : (
              <ul className="divide-y divide-line rounded-[3px] border border-line bg-white text-sm">
                {m.files.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span className="flex min-w-0 items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-ink-faint" /><span className="truncate">{f.originalName}</span></span>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-ink-muted">{fileKindLabel[f.kind]} · v{f.version} · {formatBytes(f.sizeBytes)}<a href={`/api/files/${f.id}`} className="btn-secondary btn-sm" aria-label={`Descargar ${f.originalName}`}><Download className="h-3.5 w-3.5" /></a></span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {canSee && m.revisions.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold">Respuesta de los autores a rondas anteriores</h2>
              {m.revisions.map((r) => <div key={r.id} className="card mb-2 p-4 text-sm"><p className="font-semibold">Versión {r.version} · {formatDate(r.createdAt)}</p><p className="mt-1 whitespace-pre-line text-ink-soft">{r.responseLetter}</p></div>)}
            </section>
          )}
        </div>
        <aside className="space-y-4">
          {review.dueAt && review.status !== "SUBMITTED" && <p className="card p-4 text-sm">Plazo de entrega: <strong>{formatDate(review.dueAt)}</strong></p>}
          {review.status === "INVITED" && <RespondInvitation id={review.id} />}
          {review.status === "ACCEPTED" && <ReportForm id={review.id} />}
          {review.status === "SUBMITTED" && (
            <div className="card space-y-2 p-5 text-sm">
              <h2 className="font-serif text-lg font-semibold">Informe enviado</h2>
              <p>Recomendación: <strong>{review.recommendation ? recommendationLabel[review.recommendation] : "—"}</strong> · {formatDate(review.submittedAt)}</p>
              <p className="whitespace-pre-line text-ink-soft">{review.commentsToAuthor}</p>
              {review.files.map((f) => <a key={f.id} href={`/api/files/${f.id}`} className="link inline-flex items-center gap-1 text-xs"><Download className="h-3 w-3" />{f.originalName}</a>)}
            </div>
          )}
          {review.status === "DECLINED" && <p className="card p-4 text-sm">Declinó esta invitación.</p>}
        </aside>
      </div>
    </div>
  );
}
