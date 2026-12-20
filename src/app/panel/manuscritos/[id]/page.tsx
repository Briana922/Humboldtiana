import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Check, Download, FileText, ExternalLink } from "lucide-react";
import type { DecisionType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/api";
import { requireUser, isChief } from "@/lib/auth/session";
import { getManuscriptView } from "@/server/manuscripts";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { StatusBadge } from "@/components/panel/StatusBadge";
import { AssignReviewerForm, DecisionForm, PublishForm, RevisionForm, StatusForm, WithdrawButton } from "@/components/panel/ManuscriptActions";
import { AUTHOR_REVISABLE, AUTHOR_TIMELINE, DECISION_TO_STATUS, REVIEWABLE, TRANSITIONS, canTransition, pipelineStep } from "@/lib/workflow";
import { articleTypeLabel, decisionLabel, disciplineLabel, fileKindLabel, manuscriptStatusLabel, recommendationLabel, reviewStatusLabel } from "@/lib/labels";
import { formatBytes, formatDate, formatShortDate } from "@/lib/format";
import { disciplineList, roleList, strList } from "@/lib/json";
import { cn } from "@/lib/cn";

type AuthorData = { name: string; affiliation?: string; orcid?: string; email?: string; corresponding?: boolean };

export default async function ManuscriptPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  let view;
  try {
    view = await getManuscriptView(user, id);
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) notFound();
    if (e instanceof HttpError && e.status === 403) redirect("/panel?error=permiso");
    throw e;
  }
  const { access, manuscript: m } = view;
  const editor = access === "editor";
  const author = access === "author";
  const step = pipelineStep(m.status);
  const authors = (m.authorsData as AuthorData[]) ?? [];

  const [candidateReviewers, issues] = editor
    ? await Promise.all([
        REVIEWABLE.includes(m.status)
          ? prisma.user.findMany({ where: { active: true, id: { not: m.submittedById } }, select: { id: true, name: true, roles: true, reviewerProfile: { select: { expertise: true } } }, orderBy: { name: "asc" } })
          : Promise.resolve([]),
        m.status === "PROOFREADING" && isChief(user)
          ? prisma.issue.findMany({ include: { volume: true }, orderBy: [{ year: "desc" }, { number: "desc" }] })
          : Promise.resolve([]),
      ])
    : [[], []];
  const reviewers = candidateReviewers.filter((r) => roleList(r.roles).includes("REVIEWER"));

  const decisions = (Object.keys(DECISION_TO_STATUS) as DecisionType[]).filter((d) =>
    d === "DESK_REJECT" ? ["SUBMITTED", "EDITORIAL_EVALUATION"].includes(m.status) : m.status !== "SUBMITTED" && m.status !== "EDITORIAL_EVALUATION" && canTransition(m.status, DECISION_TO_STATUS[d]),
  );
  const statusOptions = TRANSITIONS[m.status].filter((s) => s !== "PUBLISHED");

  return (
    <div>
      <p className="mb-2 text-sm"><Link className="link" href={access === "reviewer" ? "/panel/revisiones" : "/panel/manuscritos"}>← Volver</Link></p>
      <PanelTitle
        title={m.title}
        subtitle={<span className="flex flex-wrap items-center gap-2 font-mono text-xs">{m.code} · {articleTypeLabel[m.type]} · versión {m.currentVersion} · ronda {m.round} {m.isDemo && <span className="chip border-earth-200 bg-earth-100 text-earth-700">DEMO</span>}</span>}
        actions={<StatusBadge status={m.status} />}
      />

      {/* Línea de tiempo del flujo editorial (visible para el autor y el editor) */}
      {access !== "reviewer" && (
        <section aria-label="Estado del manuscrito" className="card mb-8 p-5">
          {step < 0 ? (
            <p className="text-sm">Este manuscrito está <strong>{manuscriptStatusLabel[m.status].toLowerCase()}</strong>. {m.status === "REJECTED" && "Consulte la carta de decisión más abajo."}</p>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-4 xl:grid-cols-8">
              {AUTHOR_TIMELINE.map((s, i) => {
                const done = i < step, current = i === step;
                const label = i === 3 && (m.status === "MAJOR_REVISION" || m.status === "MINOR_REVISION") ? manuscriptStatusLabel[m.status] : s.label;
                return (
                  <li key={s.label} className="flex gap-2 sm:flex-col">
                    <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", done && "border-forest-600 bg-forest-600 text-paper", current && "border-forest-700 bg-gold-faint text-earth-700 ring-4 ring-gold-faint", !done && !current && "border-line-strong text-ink-faint")}>
                      {done ? <Check className="h-4 w-4" /> : i + 1}
                    </span>
                    <span>
                      <span className={cn("block text-xs font-semibold", current ? "text-ink" : done ? "text-forest-700" : "text-ink-faint")}>{label}</span>
                      {current && <span className="block text-xs text-ink-muted">{s.hint}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}

      <div className="grid gap-8 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="mb-2 font-serif text-lg font-semibold">Resumen</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{m.abstract}</p>
            <p className="mt-3 flex flex-wrap gap-1.5">{strList(m.keywords).map((k) => <span key={k} className="chip">{k}</span>)}</p>
            <p className="mt-2 text-xs text-ink-muted">Áreas: {disciplineList(m.disciplines).map((d) => disciplineLabel[d]).join(", ")}</p>
          </section>

          {authors.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold">Autores declarados</h2>
              <ul className="space-y-1 text-sm">
                {authors.map((a, i) => (
                  <li key={i}>
                    <strong>{a.name}</strong>{a.corresponding && <span className="ml-1 text-xs text-forest-700">(correspondencia)</span>} — <span className="text-ink-muted">{a.affiliation}</span>
                    {a.orcid && <span className="ml-1 font-mono text-xs text-ink-faint">ORCID {a.orcid}</span>}
                  </li>
                ))}
              </ul>
              {editor && <p className="mt-2 text-xs text-ink-muted">Enviado por {m.submittedBy.name} ({m.submittedBy.email}) el {formatDate(m.submittedAt)}.</p>}
            </section>
          )}
          {access === "reviewer" && <p className="rounded-md border border-line bg-paper px-4 py-3 text-sm text-ink-muted">Revisión doble ciego: la identidad de los autores no se muestra.</p>}

          <section>
            <h2 className="mb-2 font-serif text-lg font-semibold">Archivos</h2>
            {m.files.length === 0 ? <p className="text-sm text-ink-muted">{access === "reviewer" ? "Acepte la invitación para acceder a los archivos." : "Sin archivos."}</p> : (
              <ul className="divide-y divide-line rounded-[3px] border border-line bg-white text-sm">
                {m.files.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span className="flex min-w-0 items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-ink-faint" /><span className="truncate">{f.originalName}</span></span>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-ink-muted">
                      {fileKindLabel[f.kind]} · v{f.version} · {formatBytes(f.sizeBytes)}
                      <a href={`/api/files/${f.id}`} className="btn-secondary btn-sm" aria-label={`Descargar ${f.originalName}`}><Download className="h-3.5 w-3.5" /></a>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {access !== "reviewer" && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold">Declaraciones</h2>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-xs font-semibold uppercase text-ink-muted">Conflictos de interés</dt><dd>{m.conflicts}</dd></div>
                <div><dt className="text-xs font-semibold uppercase text-ink-muted">Disponibilidad de datos</dt><dd>{m.dataAvailability}</dd></div>
                {m.funding && <div><dt className="text-xs font-semibold uppercase text-ink-muted">Financiamiento</dt><dd>{m.funding}</dd></div>}
                {m.ethicsStatement && <div><dt className="text-xs font-semibold uppercase text-ink-muted">Ética y permisos</dt><dd>{m.ethicsStatement}</dd></div>}
              </dl>
              {m.coverLetter && editor && <details className="mt-3 text-sm"><summary className="cursor-pointer text-forest-700">Carta de presentación</summary><p className="mt-2 whitespace-pre-line text-ink-soft">{m.coverLetter}</p></details>}
            </section>
          )}

          <section>
            <h2 className="mb-2 font-serif text-lg font-semibold">{access === "reviewer" ? "Mi revisión" : "Revisiones"}</h2>
            {m.reviews.length === 0 ? <p className="text-sm text-ink-muted">{author ? "Los informes de revisión aparecerán aquí cuando el editor los comparta." : "Sin revisores asignados."}</p> : (
              <ul className="space-y-3">
                {m.reviews.map((r) => (
                  <li key={r.id} className="card p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>{r.reviewer.name}</strong>
                      <span className="flex gap-2 text-xs"><span className="chip">Ronda {r.round}</span><span className="chip">{reviewStatusLabel[r.status]}</span>{r.recommendation && <span className="chip border-forest-200 bg-forest-50 text-forest-800">{recommendationLabel[r.recommendation]}</span>}</span>
                    </div>
                    {editor && <p className="mt-1 text-xs text-ink-muted">Invitado {formatShortDate(r.invitedAt)}{r.dueAt ? ` · plazo ${formatShortDate(r.dueAt)}` : ""}{r.submittedAt ? ` · entregado ${formatShortDate(r.submittedAt)}` : ""}</p>}
                    {r.commentsToAuthor && <div className="mt-2"><p className="text-xs font-semibold uppercase text-ink-muted">Comentarios para los autores</p><p className="whitespace-pre-line text-ink-soft">{r.commentsToAuthor}</p></div>}
                    {editor && r.commentsToEditor && <div className="mt-2"><p className="text-xs font-semibold uppercase text-ink-muted">Confidencial para el editor</p><p className="whitespace-pre-line text-ink-soft">{r.commentsToEditor}</p></div>}
                    {r.files.map((f) => <a key={f.id} href={`/api/files/${f.id}`} className="link mt-2 inline-flex items-center gap-1 text-xs"><Download className="h-3 w-3" />{f.originalName}</a>)}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {m.decisions.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold">Decisiones editoriales</h2>
              <ul className="space-y-3">
                {m.decisions.map((d) => (
                  <li key={d.id} className="card border-l-4 border-l-forest-600 p-4 text-sm">
                    <p className="font-semibold">{decisionLabel[d.decision]} <span className="font-normal text-ink-muted">· ronda {d.round} · {formatDate(d.createdAt)} · {d.editor.name}</span></p>
                    <p className="mt-2 whitespace-pre-line text-ink-soft">{d.letter}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {m.revisions.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold">Versiones corregidas</h2>
              <ul className="space-y-2 text-sm">
                {m.revisions.map((r) => <li key={r.id} className="card p-4"><p className="font-semibold">Versión {r.version} <span className="font-normal text-ink-muted">· {formatDate(r.createdAt)}</span></p><p className="mt-1 whitespace-pre-line text-ink-soft">{r.responseLetter}</p></li>)}
              </ul>
            </section>
          )}

          {m.events.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold">Historial</h2>
              <ol className="relative space-y-3 border-l border-line pl-5 text-sm">
                {m.events.map((e) => (
                  <li key={e.id}>
                    <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-forest-500" />
                    <p><strong>{manuscriptStatusLabel[e.toStatus]}</strong> <span className="text-xs text-ink-muted">{formatDate(e.createdAt)}{e.actor ? ` · ${e.actor.name}` : ""}</span></p>
                    {e.note && <p className="text-xs text-ink-muted">{e.note}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          {m.article && (
            <div className="card p-5 text-sm">
              <p className="font-semibold">Artículo publicado</p>
              <Link href={`/articulos/${m.article.slug}`} className="link mt-1 inline-flex items-center gap-1">Ver artículo <ExternalLink className="h-3.5 w-3.5" /></Link>
            </div>
          )}
          {editor && <DecisionForm id={m.id} allowed={decisions} />}
          {editor && REVIEWABLE.includes(m.status) && <AssignReviewerForm id={m.id} reviewers={reviewers.map((r) => ({ id: r.id, name: r.name, expertise: strList(r.reviewerProfile?.expertise) }))} />}
          {editor && m.status === "PROOFREADING" && isChief(user) && (
            issues.length ? <PublishForm id={m.id} issues={issues.map((i) => ({ id: i.id, label: `Vol. ${i.volume.number}, núm. ${i.number} (${i.year})${i.status !== "PUBLISHED" ? " — borrador" : ""}` }))} />
              : <p className="card p-4 text-sm">Cree un número en <Link className="link" href="/panel/numeros">Volúmenes y números</Link> para publicar.</p>
          )}
          {editor && <StatusForm id={m.id} options={statusOptions} />}
          {author && AUTHOR_REVISABLE.includes(m.status) && <RevisionForm id={m.id} />}
          {author && TRANSITIONS[m.status].includes("WITHDRAWN") && <WithdrawButton id={m.id} />}
          {access === "reviewer" && m.reviews[0] && <Link href={`/panel/revisiones/${m.reviews[0].id}`} className="btn-primary w-full">Ir a mi revisión</Link>}
        </aside>
      </div>
    </div>
  );
}
