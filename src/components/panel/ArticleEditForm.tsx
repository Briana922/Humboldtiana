"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  Eye,
  FileText,
  Image as ImageIcon,
  Table2,
  BookMarked,
  SlidersHorizontal,
  Leaf,
  MapPin,
} from "lucide-react";
import { api } from "@/lib/client-api";
import { disciplineLabel, localityKindLabel, rankLabel, taxonRoleLabel } from "@/lib/labels";
import { Paragraphs } from "@/lib/rich-text";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";

export type EditableSection = { id: string; title: string; content: string };
export type EditableFigure = { label: string; caption: string; imageUrl: string; altText: string; credit: string };
export type EditableTable = { label: string; caption: string; columns: string[]; rows: string[][]; notes: string };
export type EditableReference = { text: string; doi: string; url: string };
export type EditableArticleTaxon = { taxonId: string; role: string };
export type EditableLocality = {
  name: string;
  kind: string;
  country: string;
  region: string;
  latitude: number;
  longitude: number;
  elevationM: number | null;
  description: string;
};
export type TaxonOption = { id: string; scientificName: string; rank: string; commonName: string | null };

export type ArticleEditable = {
  id: string;
  title: string;
  titleEn: string | null;
  abstract: string;
  abstractEn: string | null;
  keywords: string[];
  keywordsEn: string[];
  regions: string[];
  disciplines: string[];
  status: "DRAFT" | "PUBLISHED" | "RETRACTED";
  issueId: string | null;
  firstPage: number | null;
  lastPage: number | null;
  doi: string | null;
  doiIsExample: boolean;
  funding: string | null;
  conflicts: string | null;
  contributions: string | null;
  dataAvailability: string | null;
  acknowledgements: string | null;
  body: EditableSection[];
  figures: EditableFigure[];
  tables: EditableTable[];
  references: EditableReference[];
  taxa: EditableArticleTaxon[];
  localities: EditableLocality[];
};

const GALLERY_PRESETS = [
  { label: "Escarabajo (Deltochilum)", url: "/illustrations/plate-beetle.jpg" },
  { label: "Rana de lluvia (Pristimantis)", url: "/illustrations/plate-frog.jpg" },
  { label: "Colibrí andino (Oreotrochilus)", url: "/illustrations/plate-hummingbird.jpg" },
  { label: "Hongo (Ophiocordyceps)", url: "/illustrations/plate-fungus.jpg" },
  { label: "Mariposa (Morpho)", url: "/illustrations/plate-butterfly.jpg" },
  { label: "Queñua (Polylepis)", url: "/illustrations/plate-polylepis.jpg" },
  { label: "Inga (Fabaceae)", url: "/illustrations/plate-leaf.jpg" },
  { label: "Puya (Bromeliaceae)", url: "/illustrations/plate-puya.jpg" },
  { label: "Perfil andino (Hero)", url: "/illustrations/hero-andes.jpg" },
];

const list = (s: string) => s.split(/[;,]/).map((x) => x.trim()).filter(Boolean);
const slugId = (s: string, fallback: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || fallback;

type Tab = "meta" | "body" | "figures" | "tables" | "refs" | "taxa" | "localities";

export function ArticleEditForm({
  article,
  issues,
  allTaxa: initialTaxa,
}: {
  article: ArticleEditable;
  issues: { id: string; label: string }[];
  allTaxa: TaxonOption[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("meta");
  const [a, setA] = useState({
    ...article,
    keywords: article.keywords.join(", "),
    keywordsEn: article.keywordsEn.join(", "),
    regions: article.regions.join(", "),
  });
  const [sections, setSections] = useState<EditableSection[]>(article.body);
  const [figures, setFigures] = useState<EditableFigure[]>(article.figures);
  const [tables, setTables] = useState<EditableTable[]>(article.tables);
  const [refs, setRefs] = useState<EditableReference[]>(article.references);
  const [articleTaxa, setArticleTaxa] = useState<EditableArticleTaxon[]>(article.taxa);
  const [localities, setLocalities] = useState<EditableLocality[]>(article.localities);
  const [taxonOptions, setTaxonOptions] = useState<TaxonOption[]>(initialTaxa);

  // Mini-formulario para crear un taxón nuevo sin salir del editor
  const [newTaxonName, setNewTaxonName] = useState("");
  const [newTaxonRank, setNewTaxonRank] = useState("SPECIES");
  const [newTaxonAuthor, setNewTaxonAuthor] = useState("");
  const [newTaxonParent, setNewTaxonParent] = useState("");
  const [creatingTaxon, setCreatingTaxon] = useState(false);

  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const set = <K extends keyof typeof a>(k: K, v: (typeof a)[K]) => setA((p) => ({ ...p, [k]: v }));
  const num = (v: string) => (v ? Number(v) : null);

  const toggleDiscipline = (d: string) => {
    setA((prev) => ({
      ...prev,
      disciplines: prev.disciplines.includes(d) ? prev.disciplines.filter((x) => x !== d) : [...prev.disciplines, d],
    }));
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const next = idx + dir;
    if (next < 0 || next >= arr.length) return arr;
    const copy = [...arr];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    return copy;
  };

  const uploadFigureImage = async (idx: number, file: File) => {
    setUploadingIdx(idx);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "figures");
      const res = await fetch("/api/uploads/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al subir la imagen");
      setFigures((prev) => prev.map((f, i) => (i === idx ? { ...f, imageUrl: data.url } : f)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir imagen");
    } finally {
      setUploadingIdx(null);
    }
  };

  const createNewTaxon = async () => {
    if (!newTaxonName.trim()) return;
    setCreatingTaxon(true);
    setError(null);
    try {
      const created = await api<TaxonOption>("/api/taxa", {
        method: "POST",
        json: {
          scientificName: newTaxonName.trim(),
          rank: newTaxonRank,
          authorship: newTaxonAuthor.trim() || undefined,
          parentId: newTaxonParent || null,
        },
      });
      setTaxonOptions((prev) => [...prev, created].sort((x, y) => x.scientificName.localeCompare(y.scientificName)));
      setArticleTaxa((prev) => [...prev, { taxonId: created.id, role: "STUDIED" }]);
      setNewTaxonName("");
      setNewTaxonAuthor("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear taxón");
    } finally {
      setCreatingTaxon(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setOk(null);
    try {
      await api(`/api/articles/${article.id}`, {
        method: "PATCH",
        json: {
          title: a.title,
          titleEn: a.titleEn || null,
          abstract: a.abstract,
          abstractEn: a.abstractEn || null,
          keywords: list(a.keywords),
          keywordsEn: list(a.keywordsEn),
          regions: list(a.regions),
          disciplines: a.disciplines,
          status: a.status,
          issueId: a.issueId || null,
          firstPage: a.firstPage,
          lastPage: a.lastPage,
          doi: a.doi || null,
          doiIsExample: a.doiIsExample,
          funding: a.funding || null,
          conflicts: a.conflicts || null,
          contributions: a.contributions || null,
          dataAvailability: a.dataAvailability || null,
          acknowledgements: a.acknowledgements || null,
          body: sections.map((s, i) => ({ id: slugId(s.id || s.title, `sec-${i + 1}`), title: s.title.trim() || `Sección ${i + 1}`, content: s.content })),
          figures: figures.filter((f) => f.imageUrl.trim() && f.label.trim()).map((f) => ({
            label: f.label,
            caption: f.caption || f.label,
            imageUrl: f.imageUrl,
            altText: f.altText || null,
            credit: f.credit || null,
          })),
          tables: tables.filter((t) => t.label.trim() && t.columns.length > 0).map((t) => ({
            label: t.label,
            caption: t.caption || t.label,
            columns: t.columns,
            rows: t.rows,
            notes: t.notes || null,
          })),
          references: refs.filter((r) => r.text.trim().length >= 3).map((r) => ({
            text: r.text,
            doi: r.doi || null,
            url: r.url || null,
          })),
          taxa: articleTaxa.filter((t) => t.taxonId),
          localities: localities.filter((l) => l.name.trim() && l.country.trim()).map((l) => ({
            name: l.name.trim(),
            kind: l.kind,
            country: l.country.trim(),
            region: l.region.trim() || null,
            latitude: Number(l.latitude),
            longitude: Number(l.longitude),
            elevationM: l.elevationM === null || Number.isNaN(Number(l.elevationM)) ? null : Math.round(Number(l.elevationM)),
            description: l.description.trim() || null,
          })),
        },
      });
      setOk("Artículo completo guardado (metadatos, texto, figuras, tablas, referencias, taxones, localidades e índice de búsqueda).");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: typeof FileText; count?: number }[] = [
    { id: "meta", label: "Metadatos", icon: SlidersHorizontal },
    { id: "body", label: "Secciones", icon: FileText, count: sections.length },
    { id: "figures", label: "Figuras", icon: ImageIcon, count: figures.length },
    { id: "tables", label: "Tablas", icon: Table2, count: tables.length },
    { id: "refs", label: "Referencias", icon: BookMarked, count: refs.length },
    { id: "taxa", label: "Taxones", icon: Leaf, count: articleTaxa.length },
    { id: "localities", label: "Mapa / Localidades", icon: MapPin, count: localities.length },
  ];

  return (
    <form onSubmit={save} className="space-y-5">
      {/* Navegación por pestañas */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-white p-1.5">
        {tabs.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
              tab === id ? "bg-forest-700 text-white shadow-sm" : "text-ink-soft hover:bg-paper-warm"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
            {count !== undefined && (
              <span className={`rounded-full px-1.5 py-0.5 text-[10.5px] ${tab === id ? "bg-white/20 text-white" : "bg-paper-warm text-ink-muted"}`}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: METADATOS */}
      {tab === "meta" && (
        <div className="card space-y-4 p-5">
          <div><label className="label" htmlFor="a-t">Título (admite *cursiva* para nombres científicos)</label><input id="a-t" className="input" value={a.title} onChange={(e) => set("title", e.target.value)} /></div>
          <div><label className="label" htmlFor="a-te">Título en inglés</label><input id="a-te" className="input" value={a.titleEn ?? ""} onChange={(e) => set("titleEn", e.target.value)} /></div>
          <div><label className="label" htmlFor="a-ab">Resumen</label><textarea id="a-ab" rows={5} className="input" value={a.abstract} onChange={(e) => set("abstract", e.target.value)} /></div>
          <div><label className="label" htmlFor="a-abe">Abstract</label><textarea id="a-abe" rows={5} className="input" value={a.abstractEn ?? ""} onChange={(e) => set("abstractEn", e.target.value)} /></div>
          <div className="grid gap-4 md:grid-cols-3">
            <div><label className="label" htmlFor="a-k">Palabras clave</label><input id="a-k" className="input" value={a.keywords} onChange={(e) => set("keywords", e.target.value)} /></div>
            <div><label className="label" htmlFor="a-ke">Keywords</label><input id="a-ke" className="input" value={a.keywordsEn} onChange={(e) => set("keywordsEn", e.target.value)} /></div>
            <div><label className="label" htmlFor="a-r">Regiones</label><input id="a-r" className="input" value={a.regions} onChange={(e) => set("regions", e.target.value)} /></div>
          </div>

          <div>
            <p className="label">Áreas temáticas</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(disciplineLabel).map(([k, label]) => {
                const active = a.disciplines.includes(k);
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => toggleDiscipline(k)}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      active ? "border-forest-700 bg-forest-700 text-white" : "border-line-strong bg-white text-ink-soft hover:border-forest-400"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="label" htmlFor="a-i">Número</label>
              <select id="a-i" className="input" value={a.issueId ?? ""} onChange={(e) => set("issueId", e.target.value || null)}>
                <option value="">Sin asignar</option>{issues.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
              </select>
            </div>
            <div><label className="label" htmlFor="a-fp">Pág. inicial</label><input id="a-fp" type="number" min={1} className="input" value={a.firstPage ?? ""} onChange={(e) => set("firstPage", num(e.target.value))} /></div>
            <div><label className="label" htmlFor="a-lp">Pág. final</label><input id="a-lp" type="number" min={1} className="input" value={a.lastPage ?? ""} onChange={(e) => set("lastPage", num(e.target.value))} /></div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2"><label className="label" htmlFor="a-doi">DOI</label><input id="a-doi" className="input font-mono" value={a.doi ?? ""} onChange={(e) => set("doi", e.target.value)} placeholder="10.xxxx/humboldtiana.2027.1.1.001" /></div>
            <div>
              <label className="label" htmlFor="a-st">Estado</label>
              <select id="a-st" className="input" value={a.status} onChange={(e) => set("status", e.target.value as typeof a.status)}>
                <option value="DRAFT">Borrador</option><option value="PUBLISHED">Publicado</option><option value="RETRACTED">Retractado</option>
              </select>
            </div>
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1 accent-forest-700" checked={a.doiIsExample} onChange={(e) => set("doiIsExample", e.target.checked)} />
            <span>DOI de ejemplo (no registrado). Desmárquelo solo cuando el DOI haya sido depositado y resuelva en doi.org.</span>
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="label" htmlFor="a-f">Financiación</label><textarea id="a-f" rows={2} className="input" value={a.funding ?? ""} onChange={(e) => set("funding", e.target.value)} /></div>
            <div><label className="label" htmlFor="a-c">Conflictos de interés</label><textarea id="a-c" rows={2} className="input" value={a.conflicts ?? ""} onChange={(e) => set("conflicts", e.target.value)} /></div>
            <div><label className="label" htmlFor="a-cr">Contribuciones (CRediT)</label><textarea id="a-cr" rows={2} className="input" value={a.contributions ?? ""} onChange={(e) => set("contributions", e.target.value)} /></div>
            <div><label className="label" htmlFor="a-d">Disponibilidad de datos</label><textarea id="a-d" rows={2} className="input" value={a.dataAvailability ?? ""} onChange={(e) => set("dataAvailability", e.target.value)} /></div>
          </div>
          <div><label className="label" htmlFor="a-ack">Agradecimientos</label><textarea id="a-ack" rows={2} className="input" value={a.acknowledgements ?? ""} onChange={(e) => set("acknowledgements", e.target.value)} /></div>
        </div>
      )}

      {/* TAB 2: TEXTO COMPLETO */}
      {tab === "body" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper-warm/70 px-4 py-3 text-xs text-ink-muted">
            <span>Formato admitido: <code>*cursiva*</code>, <code>**negrita**</code>, <code>~subíndice~</code>, <code>^superíndice^</code>, <code>### Subtítulo</code>, listas con <code>- </code> y citas con <code>&gt; </code>.</span>
            <button type="button" onClick={() => setSections((prev) => [...prev, { id: `seccion-${prev.length + 1}`, title: "Nueva sección", content: "" }])} className="btn-primary btn-sm shrink-0">
              <Plus className="h-3.5 w-3.5" />Añadir sección
            </button>
          </div>

          {sections.length === 0 && (
            <div className="card p-6 text-center text-sm text-ink-muted">
              No hay secciones todavía.
              <button
                type="button"
                onClick={() => setSections([
                  { id: "introduccion", title: "Introducción", content: "" },
                  { id: "metodos", title: "Materiales y métodos", content: "" },
                  { id: "resultados", title: "Resultados", content: "" },
                  { id: "discusion", title: "Discusión", content: "" },
                ])}
                className="btn-secondary btn-sm ml-3"
              >
                Insertar estructura IMRyD
              </button>
            </div>
          )}

          {sections.map((sec, idx) => (
            <div key={idx} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  className="input flex-1 font-serif text-base font-semibold"
                  value={sec.title}
                  placeholder="Título de la sección"
                  onChange={(e) => setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, title: e.target.value, id: slugId(e.target.value, `sec-${i + 1}`) } : s)))}
                />
                <button type="button" onClick={() => setPreviewIdx(previewIdx === idx ? null : idx)} className="btn-secondary btn-sm">
                  <Eye className="h-3.5 w-3.5" />{previewIdx === idx ? "Editar" : "Vista previa"}
                </button>
                <button type="button" onClick={() => setSections((p) => moveItem(p, idx, -1))} disabled={idx === 0} className="btn-ghost btn-sm" aria-label="Subir"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setSections((p) => moveItem(p, idx, 1))} disabled={idx === sections.length - 1} className="btn-ghost btn-sm" aria-label="Bajar"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setSections((p) => p.filter((_, i) => i !== idx))} className="btn-ghost btn-sm text-[#9b3326]" aria-label="Eliminar"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
              {previewIdx === idx ? (
                <div className="article-body rounded-lg border border-line bg-paper p-4">
                  <Paragraphs text={sec.content || "_Sin contenido._"} linkFigures />
                </div>
              ) : (
                <textarea
                  rows={8}
                  className="input font-mono text-[13px] leading-relaxed"
                  value={sec.content}
                  placeholder="Escriba los párrafos separados por una línea en blanco…"
                  onChange={(e) => setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, content: e.target.value } : s)))}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: FIGURAS */}
      {tab === "figures" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-muted">Suba imágenes de alta resolución (JPG, PNG, WebP, SVG) o elija una lámina naturalista. También se incrustarán en el PDF.</p>
            <button type="button" onClick={() => setFigures((prev) => [...prev, { label: `Figura ${prev.length + 1}`, caption: "", imageUrl: "/illustrations/plate-beetle.jpg", altText: "", credit: "" }])} className="btn-primary btn-sm shrink-0">
              <Plus className="h-3.5 w-3.5" />Añadir figura
            </button>
          </div>
          {figures.map((fig, idx) => (
            <div key={idx} className="card grid gap-4 p-5 md:grid-cols-[200px_1fr]">
              <div className="space-y-2">
                <div className="overflow-hidden rounded-lg border border-line bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fig.imageUrl} alt={fig.altText || fig.label} className="aspect-[4/3] w-full object-cover" />
                </div>
                <label className="btn-secondary btn-sm w-full cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingIdx === idx ? "Subiendo…" : "Subir imagen"}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFigureImage(idx, f); }} />
                </label>
                <select className="input text-xs" value={GALLERY_PRESETS.some((p) => p.url === fig.imageUrl) ? fig.imageUrl : ""} onChange={(e) => { if (e.target.value) setFigures((prev) => prev.map((x, i) => (i === idx ? { ...x, imageUrl: e.target.value } : x))); }}>
                  <option value="">O elegir lámina Nano Banana…</option>
                  {GALLERY_PRESETS.map((p) => <option key={p.url} value={p.url}>{p.label}</option>)}
                </select>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input className="input w-40 font-semibold" value={fig.label} placeholder="Figura 1" onChange={(e) => setFigures((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} />
                  <input className="input flex-1 font-mono text-xs" value={fig.imageUrl} onChange={(e) => setFigures((p) => p.map((x, i) => (i === idx ? { ...x, imageUrl: e.target.value } : x)))} />
                  <button type="button" onClick={() => setFigures((p) => moveItem(p, idx, -1))} disabled={idx === 0} className="btn-ghost btn-sm"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setFigures((p) => moveItem(p, idx, 1))} disabled={idx === figures.length - 1} className="btn-ghost btn-sm"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setFigures((p) => p.filter((_, i) => i !== idx))} className="btn-ghost btn-sm text-[#9b3326]"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
                <div><label className="label text-xs">Pie de figura</label><textarea rows={2} className="input" value={fig.caption} onChange={(e) => setFigures((p) => p.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)))} /></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><label className="label text-xs">Texto alternativo</label><input className="input" value={fig.altText} onChange={(e) => setFigures((p) => p.map((x, i) => (i === idx ? { ...x, altText: e.target.value } : x)))} /></div>
                  <div><label className="label text-xs">Crédito / autoría</label><input className="input" value={fig.credit} onChange={(e) => setFigures((p) => p.map((x, i) => (i === idx ? { ...x, credit: e.target.value } : x)))} /></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: TABLAS */}
      {tab === "tables" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-muted">Edite las tablas científicas del artículo (columnas separadas por <code>|</code>).</p>
            <button type="button" onClick={() => setTables((prev) => [...prev, { label: `Tabla ${prev.length + 1}`, caption: "", columns: ["Variable", "Valor"], rows: [["Ejemplo", "0"]], notes: "" }])} className="btn-primary btn-sm shrink-0">
              <Plus className="h-3.5 w-3.5" />Añadir tabla
            </button>
          </div>
          {tables.map((t, idx) => (
            <div key={idx} className="card space-y-3 p-5">
              <div className="flex items-center gap-2">
                <input className="input w-36 font-semibold" value={t.label} onChange={(e) => setTables((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} />
                <input className="input flex-1" value={t.caption} placeholder="Título de la tabla" onChange={(e) => setTables((p) => p.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)))} />
                <button type="button" onClick={() => setTables((p) => p.filter((_, i) => i !== idx))} className="btn-ghost btn-sm text-[#9b3326]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
              <div><label className="label text-xs">Encabezados (separados por |)</label><input className="input font-mono text-xs" value={t.columns.join(" | ")} onChange={(e) => setTables((p) => p.map((x, i) => (i === idx ? { ...x, columns: e.target.value.split("|").map((c) => c.trim()) } : x)))} /></div>
              <div><label className="label text-xs">Filas (una por línea, celdas separadas por |)</label><textarea rows={5} className="input font-mono text-xs" value={t.rows.map((r) => r.join(" | ")).join("\n")} onChange={(e) => setTables((p) => p.map((x, i) => (i === idx ? { ...x, rows: e.target.value.split("\n").filter((l) => l.trim()).map((l) => l.split("|").map((c) => c.trim())) } : x)))} /></div>
              <div><label className="label text-xs">Notas al pie</label><input className="input text-xs" value={t.notes} onChange={(e) => setTables((p) => p.map((x, i) => (i === idx ? { ...x, notes: e.target.value } : x)))} /></div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: REFERENCIAS */}
      {tab === "refs" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-muted">Referencias bibliográficas ordenadas (admite <code>*cursiva*</code>).</p>
            <button type="button" onClick={() => setRefs((prev) => [...prev, { text: "", doi: "", url: "" }])} className="btn-primary btn-sm shrink-0">
              <Plus className="h-3.5 w-3.5" />Añadir referencia
            </button>
          </div>
          <div className="space-y-3">
            {refs.map((r, idx) => (
              <div key={idx} className="card space-y-2 p-4">
                <div className="flex items-start gap-2">
                  <span className="mt-2 font-mono text-xs text-ink-faint">{idx + 1}.</span>
                  <textarea rows={2} className="input flex-1 text-sm" value={r.text} onChange={(e) => setRefs((p) => p.map((x, i) => (i === idx ? { ...x, text: e.target.value } : x)))} />
                  <button type="button" onClick={() => setRefs((p) => moveItem(p, idx, -1))} disabled={idx === 0} className="btn-ghost btn-sm"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setRefs((p) => moveItem(p, idx, 1))} disabled={idx === refs.length - 1} className="btn-ghost btn-sm"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setRefs((p) => p.filter((_, i) => i !== idx))} className="btn-ghost btn-sm text-[#9b3326]"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
                <div className="grid gap-2 pl-6 sm:grid-cols-2">
                  <input className="input font-mono text-xs" value={r.doi} placeholder="DOI (opcional)" onChange={(e) => setRefs((p) => p.map((x, i) => (i === idx ? { ...x, doi: e.target.value } : x)))} />
                  <input className="input font-mono text-xs" value={r.url} placeholder="URL (opcional)" onChange={(e) => setRefs((p) => p.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: TAXONES */}
      {tab === "taxa" && (
        <div className="space-y-5">
          <div className="card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold">Taxones vinculados a este artículo</h3>
              <button
                type="button"
                onClick={() => setArticleTaxa((prev) => [...prev, { taxonId: taxonOptions[0]?.id ?? "", role: "STUDIED" }])}
                className="btn-primary btn-sm"
                disabled={taxonOptions.length === 0}
              >
                <Plus className="h-3.5 w-3.5" />Vincular taxón
              </button>
            </div>
            {articleTaxa.length === 0 && <p className="text-sm text-ink-muted">Ningún taxón vinculado todavía.</p>}
            {articleTaxa.map((t, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-2">
                <select
                  className="input flex-1"
                  value={t.taxonId}
                  onChange={(e) => setArticleTaxa((p) => p.map((x, i) => (i === idx ? { ...x, taxonId: e.target.value } : x)))}
                >
                  {taxonOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.scientificName} ({rankLabel[opt.rank as keyof typeof rankLabel] ?? opt.rank}){opt.commonName ? ` — ${opt.commonName}` : ""}
                    </option>
                  ))}
                </select>
                <select
                  className="input w-48"
                  value={t.role}
                  onChange={(e) => setArticleTaxa((p) => p.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)))}
                >
                  {Object.entries(taxonRoleLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                <button type="button" onClick={() => setArticleTaxa((p) => p.filter((_, i) => i !== idx))} className="btn-ghost btn-sm text-[#9b3326]" aria-label="Quitar"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>

          <div className="card space-y-3 bg-paper-warm/40 p-5">
            <h3 className="font-serif text-base font-semibold">Crear y añadir un taxón nuevo al árbol</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div><label className="label text-xs">Nombre científico</label><input className="input" value={newTaxonName} onChange={(e) => setNewTaxonName(e.target.value)} placeholder="Ej. Oreotrochilus chimborazo" /></div>
              <div>
                <label className="label text-xs">Rango</label>
                <select className="input" value={newTaxonRank} onChange={(e) => setNewTaxonRank(e.target.value)}>
                  {Object.entries(rankLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </div>
              <div><label className="label text-xs">Autoría (opcional)</label><input className="input" value={newTaxonAuthor} onChange={(e) => setNewTaxonAuthor(e.target.value)} placeholder="Delattre & Bourcier, 1846" /></div>
              <div>
                <label className="label text-xs">Taxón padre (opcional)</label>
                <select className="input" value={newTaxonParent} onChange={(e) => setNewTaxonParent(e.target.value)}>
                  <option value="">Raíz (sin padre)</option>
                  {taxonOptions.map((opt) => <option key={opt.id} value={opt.id}>{opt.scientificName} ({opt.rank})</option>)}
                </select>
              </div>
            </div>
            <button type="button" onClick={createNewTaxon} disabled={creatingTaxon || !newTaxonName.trim()} className="btn-secondary btn-sm">
              <Leaf className="h-3.5 w-3.5" />{creatingTaxon ? "Creando…" : "Crear taxón y vincular al artículo"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 7: LOCALIDADES DEL MAPA */}
      {tab === "localities" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-muted">Localidades georreferenciadas (WGS84). Aparecerán automáticamente en el mapa del artículo y en el Mapa de exploración global.</p>
            <button
              type="button"
              onClick={() => setLocalities((prev) => [...prev, { name: "Nueva estación de muestreo", kind: "SAMPLING_SITE", country: "Perú", region: "", latitude: -10.5, longitude: -75.4, elevationM: 2200, description: "" }])}
              className="btn-primary btn-sm shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />Añadir localidad
            </button>
          </div>
          {localities.length === 0 && <p className="card p-6 text-center text-sm text-ink-muted">Este artículo no tiene localidades georreferenciadas aún.</p>}
          {localities.map((l, idx) => (
            <div key={idx} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <input className="input flex-1 font-medium" value={l.name} placeholder="Nombre de la localidad" onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} />
                <select className="input w-48" value={l.kind} onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, kind: e.target.value } : x)))}>
                  {Object.entries(localityKindLabel).map(([k, lbl]) => <option key={k} value={k}>{lbl}</option>)}
                </select>
                <button type="button" onClick={() => setLocalities((p) => p.filter((_, i) => i !== idx))} className="btn-ghost btn-sm text-[#9b3326]" aria-label="Eliminar"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div><label className="label text-xs">País</label><input className="input" value={l.country} onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, country: e.target.value } : x)))} /></div>
                <div><label className="label text-xs">Región / Depto.</label><input className="input" value={l.region} onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, region: e.target.value } : x)))} /></div>
                <div><label className="label text-xs">Latitud (°)</label><input type="number" step="any" className="input font-mono text-xs" value={l.latitude} onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, latitude: Number(e.target.value) } : x)))} /></div>
                <div><label className="label text-xs">Longitud (°)</label><input type="number" step="any" className="input font-mono text-xs" value={l.longitude} onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, longitude: Number(e.target.value) } : x)))} /></div>
                <div><label className="label text-xs">Altitud (m)</label><input type="number" className="input font-mono text-xs" value={l.elevationM ?? ""} onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, elevationM: e.target.value ? Number(e.target.value) : null } : x)))} /></div>
              </div>
              <div><label className="label text-xs">Descripción / notas de hábitat</label><input className="input text-xs" value={l.description} onChange={(e) => setLocalities((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))} /></div>
            </div>
          ))}
        </div>
      )}

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white/95 p-4 shadow-lg backdrop-blur">
        <div className="min-w-0 flex-1">
          <FormError message={error} />
          <FormSuccess message={ok} />
          {!error && !ok && <p className="text-xs text-ink-muted">Guarda los cambios de todas las pestañas en una sola transacción.</p>}
        </div>
        <button className="btn-primary shrink-0" disabled={busy}>{busy ? "Guardando…" : "Guardar artículo completo"}</button>
      </div>
    </form>
  );
}
