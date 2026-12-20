"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DecisionType, ManuscriptStatus } from "@prisma/client";
import { api } from "@/lib/client-api";
import { decisionLabel, manuscriptStatusLabel } from "@/lib/labels";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";

function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>, success: string) => {
    setBusy(true); setError(null); setOk(null);
    try { await fn(); setOk(success); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Error inesperado"); }
    finally { setBusy(false); }
  };
  return { busy, error, ok, run };
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <h3 className="mb-3 font-serif text-lg font-semibold">{title}</h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function StatusForm({ id, options }: { id: string; options: ManuscriptStatus[] }) {
  const { busy, error, ok, run } = useAction();
  const [to, setTo] = useState<ManuscriptStatus | "">(options[0] ?? "");
  const [note, setNote] = useState("");
  if (!options.length) return null;
  return (
    <Box title="Cambiar estado">
      <label className="label" htmlFor="st-to">Nuevo estado</label>
      <select id="st-to" className="input" value={to} onChange={(e) => setTo(e.target.value as ManuscriptStatus)}>
        {options.map((s) => <option key={s} value={s}>{manuscriptStatusLabel[s]}</option>)}
      </select>
      <label className="label" htmlFor="st-note">Nota interna (opcional)</label>
      <textarea id="st-note" className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary w-full" disabled={busy || !to} onClick={() => run(() => api(`/api/manuscripts/${id}/status`, { method: "POST", json: { status: to, note: note || undefined } }), "Estado actualizado.")}>
        {busy ? "Guardando…" : "Aplicar cambio"}
      </button>
    </Box>
  );
}

export function AssignReviewerForm({ id, reviewers }: { id: string; reviewers: { id: string; name: string; expertise: string[] }[] }) {
  const { busy, error, ok, run } = useAction();
  const [reviewerId, setReviewerId] = useState("");
  const [dueDays, setDueDays] = useState(21);
  return (
    <Box title="Invitar revisor">
      {reviewers.length === 0 ? <p className="text-sm text-ink-muted">No hay revisores disponibles.</p> : (<>
        <label className="label" htmlFor="rv-id">Revisor</label>
        <select id="rv-id" className="input" value={reviewerId} onChange={(e) => setReviewerId(e.target.value)}>
          <option value="">Seleccione…</option>
          {reviewers.map((r) => <option key={r.id} value={r.id}>{r.name}{r.expertise.length ? ` — ${r.expertise.slice(0, 3).join(", ")}` : ""}</option>)}
        </select>
        <label className="label" htmlFor="rv-days">Plazo (días)</label>
        <input id="rv-days" type="number" min={7} max={90} className="input" value={dueDays} onChange={(e) => setDueDays(Number(e.target.value))} />
        <FormError message={error} /><FormSuccess message={ok} />
        <button className="btn-primary w-full" disabled={busy || !reviewerId} onClick={() => run(() => api(`/api/manuscripts/${id}/reviewers`, { method: "POST", json: { reviewerId, dueDays } }), "Invitación enviada.")}>
          {busy ? "Enviando…" : "Enviar invitación"}
        </button>
        <p className="text-xs text-ink-faint">La revisión es doble ciego: el revisor no verá los nombres de los autores.</p>
      </>)}
    </Box>
  );
}

const TEMPLATES: Record<DecisionType, string> = {
  ACCEPT: "Nos complace informarle que su manuscrito ha sido aceptado para publicación en HUMBOLDTIANA. En breve recibirá las pruebas de imprenta.",
  MINOR_REVISION: "Su manuscrito requiere revisiones menores. Le pedimos atender los comentarios de los revisores y enviar una versión corregida junto con una carta de respuesta.",
  MAJOR_REVISION: "Su manuscrito requiere revisiones mayores antes de que podamos considerar su publicación. Adjuntamos los comentarios de los revisores.",
  REJECT: "Lamentamos informarle que, tras la revisión por pares, su manuscrito no ha sido aceptado para publicación en HUMBOLDTIANA.",
  DESK_REJECT: "Tras la evaluación editorial, consideramos que el manuscrito no se ajusta al alcance o a los requisitos de la revista, por lo que no será enviado a revisión por pares.",
};

export function DecisionForm({ id, allowed }: { id: string; allowed: DecisionType[] }) {
  const { busy, error, ok, run } = useAction();
  const [decision, setDecision] = useState<DecisionType | "">(allowed[0] ?? "");
  const [letter, setLetter] = useState(allowed[0] ? TEMPLATES[allowed[0]] : "");
  if (!allowed.length) return null;
  return (
    <Box title="Registrar decisión editorial">
      <label className="label" htmlFor="dc-d">Decisión</label>
      <select id="dc-d" className="input" value={decision} onChange={(e) => { const d = e.target.value as DecisionType; setDecision(d); setLetter(TEMPLATES[d]); }}>
        {allowed.map((d) => <option key={d} value={d}>{decisionLabel[d]}</option>)}
      </select>
      <label className="label" htmlFor="dc-l">Carta al autor</label>
      <textarea id="dc-l" className="input" rows={6} value={letter} onChange={(e) => setLetter(e.target.value)} />
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary w-full" disabled={busy || !decision} onClick={() => run(() => api(`/api/manuscripts/${id}/decision`, { method: "POST", json: { decision, letter } }), "Decisión registrada y comunicada al autor.")}>
        {busy ? "Registrando…" : "Registrar decisión"}
      </button>
    </Box>
  );
}

export function PublishForm({ id, issues }: { id: string; issues: { id: string; label: string }[] }) {
  const { busy, error, ok, run } = useAction();
  const [issueId, setIssueId] = useState(issues[0]?.id ?? "");
  const [firstPage, setFirst] = useState("");
  const [lastPage, setLast] = useState("");
  return (
    <Box title="Publicar artículo">
      <p className="text-sm text-ink-muted">Crea el artículo, le asigna un DOI (de ejemplo mientras la revista no tenga prefijo real) y lo incluye en el número elegido.</p>
      <label className="label" htmlFor="pb-i">Número</label>
      <select id="pb-i" className="input" value={issueId} onChange={(e) => setIssueId(e.target.value)}>
        {issues.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
      </select>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="pb-f">Página inicial</label><input id="pb-f" type="number" min={1} className="input" value={firstPage} onChange={(e) => setFirst(e.target.value)} /></div>
        <div><label className="label" htmlFor="pb-l">Página final</label><input id="pb-l" type="number" min={1} className="input" value={lastPage} onChange={(e) => setLast(e.target.value)} /></div>
      </div>
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary w-full" disabled={busy || !issueId} onClick={() => run(() => api(`/api/manuscripts/${id}/publish`, { method: "POST", json: { issueId, firstPage: firstPage ? Number(firstPage) : undefined, lastPage: lastPage ? Number(lastPage) : undefined } }), "Artículo publicado.")}>
        {busy ? "Publicando…" : "Publicar"}
      </button>
    </Box>
  );
}

export function RevisionForm({ id }: { id: string }) {
  const { busy, error, ok, run } = useAction();
  return (
    <Box title="Enviar versión corregida">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const body = new FormData(form);
          run(() => api(`/api/manuscripts/${id}/revisions`, { method: "POST", body }).then(() => form.reset()), "Versión corregida enviada. El equipo editorial la evaluará.");
        }}
      >
        <div><label className="label" htmlFor="rv-letter">Respuesta a los revisores *</label><textarea id="rv-letter" name="responseLetter" required minLength={20} rows={5} className="input" placeholder="Describa punto por punto los cambios realizados…" /></div>
        <div><label className="label" htmlFor="rv-ms">Manuscrito corregido (DOC, DOCX, ODT, PDF, LaTeX) *</label><input id="rv-ms" name="manuscript" type="file" required accept=".doc,.docx,.odt,.pdf,.tex,.rtf" className="input" /></div>
        <div><label className="label" htmlFor="rv-rf">Carta de respuesta (archivo, opcional)</label><input id="rv-rf" name="responseFile" type="file" accept=".doc,.docx,.odt,.pdf" className="input" /></div>
        <div><label className="label" htmlFor="rv-fg">Figuras actualizadas (opcional)</label><input id="rv-fg" name="figures" type="file" multiple accept="image/*,.tif,.tiff" className="input" /></div>
        <FormError message={error} /><FormSuccess message={ok} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Enviando…" : "Enviar versión corregida"}</button>
      </form>
    </Box>
  );
}

export function WithdrawButton({ id }: { id: string }) {
  const { busy, error, run } = useAction();
  return (
    <div className="space-y-2">
      <FormError message={error} />
      <button
        className="btn-ghost btn-sm text-[#9b3326]"
        disabled={busy}
        onClick={() => { if (confirm("¿Retirar este manuscrito? Esta acción no se puede deshacer.")) run(() => api(`/api/manuscripts/${id}/status`, { method: "POST", json: { status: "WITHDRAWN", note: "Retirado por el autor" } }), "Manuscrito retirado."); }}
      >
        Retirar manuscrito
      </button>
    </div>
  );
}
