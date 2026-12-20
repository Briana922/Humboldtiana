"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { recommendationLabel } from "@/lib/labels";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";

export function RespondInvitation({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const respond = async (accept: boolean) => {
    setBusy(true); setError(null);
    try { await api(`/api/reviews/${id}/respond`, { method: "POST", json: { accept } }); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Error"); }
    finally { setBusy(false); }
  };
  return (
    <div className="card space-y-3 p-5">
      <h2 className="font-serif text-lg font-semibold">Invitación a revisar</h2>
      <p className="text-sm text-ink-muted">Antes de aceptar, confirme que no tiene conflictos de interés con el tema ni con posibles autores, y que puede entregar el informe en el plazo indicado.</p>
      <FormError message={error} />
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" disabled={busy} onClick={() => respond(true)}>Aceptar invitación</button>
        <button className="btn-secondary" disabled={busy} onClick={() => respond(false)}>Declinar</button>
      </div>
    </div>
  );
}

export function ReportForm({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  return (
    <form
      className="card space-y-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true); setError(null);
        try {
          await api(`/api/reviews/${id}/report`, { method: "POST", body: new FormData(e.currentTarget) });
          setOk("Informe enviado. Gracias por su contribución a la revista.");
          router.refresh();
        } catch (err) { setError(err instanceof Error ? err.message : "Error"); }
        finally { setBusy(false); }
      }}
    >
      <h2 className="font-serif text-lg font-semibold">Informe de revisión</h2>
      <fieldset>
        <legend className="label">Recomendación *</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(recommendationLabel) as (keyof typeof recommendationLabel)[]).map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2 text-sm has-[:checked]:border-forest-600 has-[:checked]:bg-forest-50">
              <input type="radio" name="recommendation" value={r} required className="accent-forest-700" />{recommendationLabel[r]}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="ca">Comentarios para los autores * <span className="font-normal text-ink-faint">(se comparten de forma anónima)</span></label>
        <textarea id="ca" name="commentsToAuthor" required minLength={50} rows={8} className="input" placeholder="Valoración general, aspectos metodológicos, taxonómicos y de presentación; comentarios específicos por sección…" />
      </div>
      <div>
        <label className="label" htmlFor="ce">Comentarios confidenciales para el editor</label>
        <textarea id="ce" name="commentsToEditor" rows={4} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="rf">Informe o manuscrito anotado (opcional)</label>
        <input id="rf" name="report" type="file" accept=".pdf,.doc,.docx,.odt" className="input" />
        <p className="mt-1 text-xs text-ink-faint">Elimine su nombre de las propiedades del archivo para preservar el anonimato.</p>
      </div>
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary" disabled={busy}>{busy ? "Enviando…" : "Enviar informe"}</button>
    </form>
  );
}
