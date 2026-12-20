"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { articleTypeLabel, disciplineLabel } from "@/lib/labels";
import { isValidOrcid } from "@/lib/orcid";
import { FormError } from "./FormStatus";

type AuthorRow = { name: string; affiliation: string; orcid: string; email: string; corresponding: boolean };
const emptyAuthor = (corresponding = false): AuthorRow => ({ name: "", affiliation: "", orcid: "", email: "", corresponding });

function Fieldset({ n, title, children, hint }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="card p-5 md:p-7">
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex items-baseline gap-3 border-b border-line pb-3">
        <span className="font-mono text-sm text-forest-700">{String(n).padStart(2, "0")}</span>
        <h3 className="font-serif text-xl font-semibold">{title}</h3>
      </div>
      {hint && <p className="-mt-2 mb-4 text-sm text-ink-muted">{hint}</p>}
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

export function SubmissionForm({ defaultAuthor }: { defaultAuthor: Partial<AuthorRow> }) {
  const [authors, setAuthors] = useState<AuthorRow[]>([{ ...emptyAuthor(true), ...defaultAuthor, corresponding: true }]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ id: string; code: string } | null>(null);
  const [abstractLen, setAbstractLen] = useState(0);

  const update = (i: number, patch: Partial<AuthorRow>) =>
    setAuthors((list) => list.map((a, j) => (j === i ? { ...a, ...patch } : patch.corresponding ? { ...a, corresponding: false } : a)));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const bad = authors.find((a) => a.orcid && !isValidOrcid(a.orcid));
    if (bad) { setError(`El ORCID de ${bad.name || "un autor"} no es válido (verifique el dígito de control).`); return; }
    const fd = new FormData(e.currentTarget);
    fd.set("authors", JSON.stringify(authors));
    fd.set("declarations", fd.get("declarations") ? "true" : "false");
    setBusy(true);
    try {
      const res = await fetch("/api/manuscripts", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error([data.error, data.details?.fieldErrors && Object.values(data.details.fieldErrors).flat().join(" ")].filter(Boolean).join(": "));
      setDone(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  if (done) {
    return (
      <div className="card p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-forest-600" />
        <h3 className="mt-4 font-serif text-2xl font-semibold">Manuscrito recibido</h3>
        <p className="mt-2 text-ink-muted">Identificador asignado:</p>
        <p className="mt-1 font-mono text-3xl tracking-wider text-forest-800">{done.code}</p>
        <p className="mx-auto mt-4 max-w-md text-sm text-ink-muted">Use este identificador en toda comunicación con la revista. Puede seguir el estado del manuscrito desde su panel.</p>
        <Link href={`/panel/manuscritos/${done.id}`} className="btn-primary mt-6">Ver estado del manuscrito</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" encType="multipart/form-data">
      <Fieldset n={1} title="Información del manuscrito">
        <div><label className="label" htmlFor="s-title">Título</label><textarea id="s-title" name="title" required minLength={10} rows={2} className="input font-serif text-base" placeholder="Use *cursiva* para nombres científicos" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="s-type">Tipo de artículo</label>
            <select id="s-type" name="type" required className="input" defaultValue="">
              <option value="" disabled>Seleccione…</option>
              {Object.entries(articleTypeLabel).filter(([k]) => k !== "EDITORIAL").map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="s-kw">Palabras clave</label><input id="s-kw" name="keywords" required className="input" placeholder="3 a 10, separadas por punto y coma" /></div>
        </div>
        <div>
          <span className="label">Áreas temáticas</span>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
            {Object.entries(disciplineLabel).map(([k, v]) => (
              <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name="disciplines" value={k} className="accent-forest-700" />{v}</label>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="s-abs">Resumen</label>
          <textarea id="s-abs" name="abstract" required minLength={100} maxLength={4000} rows={7} className="input" onChange={(e) => setAbstractLen(e.target.value.length)} />
          <p className="hint">{abstractLen} / 4000 caracteres (mínimo 100). Máximo recomendado: 300 palabras.</p>
        </div>
      </Fieldset>

      <Fieldset n={2} title="Autores, afiliaciones y ORCID" hint="Indique a todos los autores en el orden de publicación. La revisión es doble ciego: estos datos no se muestran a los revisores.">
        {authors.map((a, i) => (
          <div key={i} className="rounded-[3px] border border-line bg-paper p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs text-ink-muted">Autor {i + 1}</span>
              {authors.length > 1 && <button type="button" onClick={() => setAuthors((l) => l.filter((_, j) => j !== i))} className="btn-ghost btn-sm text-[#9b3326]"><Trash2 className="h-3.5 w-3.5" />Quitar</button>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="label" htmlFor={`a-name-${i}`}>Nombre completo</label><input id={`a-name-${i}`} required className="input" value={a.name} onChange={(e) => update(i, { name: e.target.value })} /></div>
              <div><label className="label" htmlFor={`a-mail-${i}`}>Correo</label><input id={`a-mail-${i}`} type="email" className="input" value={a.email} onChange={(e) => update(i, { email: e.target.value })} /></div>
              <div><label className="label" htmlFor={`a-aff-${i}`}>Afiliación</label><input id={`a-aff-${i}`} required className="input" value={a.affiliation} onChange={(e) => update(i, { affiliation: e.target.value })} /></div>
              <div>
                <label className="label" htmlFor={`a-orcid-${i}`}>ORCID</label>
                <input id={`a-orcid-${i}`} className={`input font-mono ${a.orcid && !isValidOrcid(a.orcid) ? "border-[#c0533f]" : ""}`} placeholder="0000-0000-0000-0000" value={a.orcid} onChange={(e) => update(i, { orcid: e.target.value })} />
                {a.orcid && !isValidOrcid(a.orcid) && <p className="hint text-[#9b3326]">ORCID no válido</p>}
              </div>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="radio" name="corresponding-ui" checked={a.corresponding} onChange={() => update(i, { corresponding: true })} className="accent-forest-700" />Autor de correspondencia</label>
          </div>
        ))}
        <button type="button" onClick={() => setAuthors((l) => [...l, emptyAuthor()])} className="btn-secondary"><Plus className="h-4 w-4" />Añadir autor</button>
      </Fieldset>

      <Fieldset n={3} title="Archivos" hint="Manuscrito anonimizado (sin nombres ni afiliaciones) en DOCX, ODT, LaTeX o PDF. Figuras en TIFF, PNG, JPEG, SVG o PDF.">
        <div><label className="label" htmlFor="s-file">Archivo del manuscrito</label><input id="s-file" name="manuscript" type="file" required accept=".pdf,.doc,.docx,.odt,.tex,.rtf" className="input file:mr-3 file:rounded file:border-0 file:bg-forest-50 file:px-3 file:py-1 file:text-forest-800" /></div>
        <div><label className="label" htmlFor="s-figs">Figuras</label><input id="s-figs" name="figures" type="file" multiple accept="image/*,.pdf,.eps" className="input file:mr-3 file:rounded file:border-0 file:bg-forest-50 file:px-3 file:py-1 file:text-forest-800" /></div>
        <div><label className="label" htmlFor="s-supp">Material suplementario</label><input id="s-supp" name="supplementary" type="file" multiple className="input file:mr-3 file:rounded file:border-0 file:bg-forest-50 file:px-3 file:py-1 file:text-forest-800" /><p className="hint">Tablas, datos Darwin Core, secuencias, vídeos… Para conjuntos grandes, indique el repositorio en «Disponibilidad de datos».</p></div>
      </Fieldset>

      <Fieldset n={4} title="Declaraciones">
        <div><label className="label" htmlFor="s-coi">Declaración de conflictos de interés</label><textarea id="s-coi" name="conflicts" required rows={2} className="input" placeholder="Los autores declaran no tener conflictos de interés." /></div>
        <div><label className="label" htmlFor="s-fund">Financiación</label><textarea id="s-fund" name="funding" rows={2} className="input" placeholder="Agencia, programa y número de proyecto" /></div>
        <div><label className="label" htmlFor="s-data">Disponibilidad de datos</label><textarea id="s-data" name="dataAvailability" required rows={2} className="input" placeholder="Repositorio e identificador persistente (DOI, número de acceso, URL del conjunto de datos)" /></div>
        <div><label className="label" htmlFor="s-eth">Permisos y ética</label><textarea id="s-eth" name="ethicsStatement" rows={2} className="input" placeholder="Permisos de colecta/exportación, comité de ética, acceso a recursos genéticos" /></div>
        <div><label className="label" htmlFor="s-cover">Carta de presentación (opcional)</label><textarea id="s-cover" name="coverLetter" rows={4} className="input" /></div>
        <label className="flex items-start gap-3 rounded-md bg-paper-warm p-4 text-sm">
          <input type="checkbox" name="declarations" required className="mt-1 accent-forest-700" />
          <span>Declaro que el manuscrito es original, no ha sido publicado ni está en evaluación en otra revista, que todos los autores aprobaron el envío y que se cumplen las <Link href="/politicas/etica-de-publicacion" className="link" target="_blank">políticas de ética</Link> y de <Link href="/politicas/politica-de-autoria" className="link" target="_blank">autoría</Link> de la revista.</span>
        </label>
      </Fieldset>

      <FormError message={error} />
      <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <button className="btn-primary w-full py-3 text-base sm:w-auto sm:px-8" disabled={busy}>{busy ? "Enviando manuscrito…" : "Enviar manuscrito"}</button>
      </div>
    </form>
  );
}
