"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Pencil, X } from "lucide-react";
import { api } from "@/lib/client-api";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";
import { IssueCover } from "@/components/IssueCover";

function useRun() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true); setError(null); setOk(null);
    try { await fn(); setOk(msg); router.refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Error"); } finally { setBusy(false); }
  };
  return { busy, error, ok, run };
}

export function NewVolumeForm({ nextNumber, nextYear }: { nextNumber: number; nextYear: number }) {
  const { busy, error, ok, run } = useRun();
  const [number, setNumber] = useState(nextNumber);
  const [year, setYear] = useState(nextYear);
  return (
    <form className="card space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); run(() => api("/api/volumes", { method: "POST", json: { number, year } }), `Volumen ${number} creado.`); }}>
      <h2 className="font-serif text-lg font-semibold">Nuevo volumen</h2>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="v-n">Número</label><input id="v-n" type="number" min={1} className="input" value={number} onChange={(e) => setNumber(Number(e.target.value))} /></div>
        <div><label className="label" htmlFor="v-y">Año</label><input id="v-y" type="number" min={2000} className="input" value={year} onChange={(e) => setYear(Number(e.target.value))} /></div>
      </div>
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary" disabled={busy}>Crear volumen</button>
    </form>
  );
}

export function NewIssueForm({ volumes }: { volumes: { id: string; label: string; nextIssue: number }[] }) {
  const { busy, error, ok, run } = useRun();
  const [volumeId, setVolumeId] = useState(volumes[0]?.id ?? "");
  const vol = volumes.find((v) => v.id === volumeId);
  const [number, setNumber] = useState(vol?.nextIssue ?? 1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  return (
    <form className="card space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); run(() => api("/api/issues", { method: "POST", json: { volumeId, number, title: title || undefined, description: description || undefined } }), "Número creado como borrador."); }}>
      <h2 className="font-serif text-lg font-semibold">Nuevo número</h2>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="i-v">Volumen</label>
          <select id="i-v" className="input" value={volumeId} onChange={(e) => { setVolumeId(e.target.value); setNumber(volumes.find((v) => v.id === e.target.value)?.nextIssue ?? 1); }}>
            {volumes.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        </div>
        <div><label className="label" htmlFor="i-n">Número</label><input id="i-n" type="number" min={1} className="input" value={number} onChange={(e) => setNumber(Number(e.target.value))} /></div>
      </div>
      <div><label className="label" htmlFor="i-t">Título temático (opcional)</label><input id="i-t" className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div><label className="label" htmlFor="i-d">Descripción (opcional)</label><textarea id="i-d" rows={3} className="input" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary" disabled={busy || !volumeId}>Crear número</button>
    </form>
  );
}

export function IssueStatusButton({ id, status }: { id: string; status: "DRAFT" | "SCHEDULED" | "PUBLISHED" }) {
  const { busy, error, run } = useRun();
  const next = status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button className={next === "PUBLISHED" ? "btn-primary btn-sm" : "btn-secondary btn-sm"} disabled={busy}
        onClick={() => { if (next === "PUBLISHED" || confirm("¿Retirar este número de la web pública?")) run(() => api(`/api/issues/${id}`, { method: "PATCH", json: { status: next } }), "OK"); }}>
        {next === "PUBLISHED" ? "Publicar número" : "Pasar a borrador"}
      </button>
      {error && <span className="text-xs text-[#9b3326]">{error}</span>}
    </span>
  );
}

const COVER_PRESETS = [
  { label: "Andes y Amazonía (Nano Banana)", url: "/illustrations/cover-v1n1.jpg" },
  { label: "Gradientes y colecciones (Nano Banana)", url: "/illustrations/cover-v1n2.jpg" },
  { label: "Perfil altitudinal andino (Nano Banana)", url: "/illustrations/hero-andes.jpg" },
];

export type EditableIssue = {
  id: string;
  volumeNumber: number;
  number: number;
  year: number;
  title: string | null;
  description: string | null;
  coverImage: string | null;
  coverCaption: string | null;
  isDemo: boolean;
};

export function IssueCoverEditor({ issue }: { issue: EditableIssue }) {
  const { busy, error, ok, run } = useRun();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(issue.title ?? "");
  const [description, setDescription] = useState(issue.description ?? "");
  const [coverImage, setCoverImage] = useState(issue.coverImage ?? "/illustrations/cover-v1n1.jpg");
  const [coverCaption, setCoverCaption] = useState(issue.coverCaption ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setUploadErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "covers");
      const res = await fetch("/api/uploads/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al subir portada");
      setCoverImage(data.url);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : "Error al subir");
    } finally {
      setUploading(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-secondary btn-sm">
        <Pencil className="h-3.5 w-3.5" />Portada y datos
      </button>
    );
  }

  return (
    <div className="mt-4 w-full rounded-xl border border-line bg-paper-warm/50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-serif text-base font-semibold">Editar Vol. {issue.volumeNumber}, Núm. {issue.number}</h3>
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost btn-sm" aria-label="Cerrar"><X className="h-4 w-4" /></button>
      </div>
      <div className="grid gap-5 md:grid-cols-[180px_1fr]">
        <div className="space-y-2">
          <IssueCover
            coverImage={coverImage}
            volume={issue.volumeNumber}
            number={issue.number}
            year={issue.year}
            title={title || null}
            isDemo={issue.isDemo}
            compact
          />
          <label className="btn-secondary btn-sm w-full cursor-pointer">
            <Upload className="h-3.5 w-3.5" />{uploading ? "Subiendo…" : "Subir portada"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
          </label>
          <select
            className="input text-xs"
            value={COVER_PRESETS.some((c) => c.url === coverImage) ? coverImage : ""}
            onChange={(e) => { if (e.target.value) setCoverImage(e.target.value); }}
          >
            <option value="">Portadas Nano Banana…</option>
            {COVER_PRESETS.map((c) => <option key={c.url} value={c.url}>{c.label}</option>)}
          </select>
        </div>
        <div className="space-y-3">
          <div><label className="label text-xs">Título temático</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div><label className="label text-xs">Descripción del número</label><textarea rows={2} className="input" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div><label className="label text-xs">Pie de portada</label><input className="input" value={coverCaption} onChange={(e) => setCoverCaption(e.target.value)} /></div>
          <div><label className="label text-xs">URL de imagen</label><input className="input font-mono text-xs" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} /></div>
          <FormError message={uploadErr || error} />
          <FormSuccess message={ok} />
          <button
            type="button"
            disabled={busy}
            className="btn-primary btn-sm"
            onClick={() => run(() => api(`/api/issues/${issue.id}`, {
              method: "PATCH",
              json: { title: title || null, description: description || null, coverImage: coverImage || null, coverCaption: coverCaption || null },
            }), "Número y portada actualizados.")}
          >
            {busy ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
