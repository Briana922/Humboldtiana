import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { searchArticles, searchFacets, type SearchParams } from "@/lib/search";
import { articleTypeLabel, disciplineLabel } from "@/lib/labels";
import { ArticleCard } from "./ArticleCard";
import { Pagination } from "./Pagination";

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const FIELD_LABELS: Record<string, string> = { q: "Texto", title: "Título", author: "Autor", keyword: "Palabra clave", taxon: "Taxón", region: "Región", year: "Año", type: "Tipo", discipline: "Área" };

/** Vista de búsqueda/listado compartida por /articulos y /buscar. Funciona sin JavaScript (formularios GET). */
export async function SearchView({ raw, basePath, advanced }: { raw: Raw; basePath: string; advanced: boolean }) {
  const p: Record<string, string | undefined> = {};
  for (const k of [...Object.keys(FIELD_LABELS), "sort"]) p[k] = one(raw[k])?.slice(0, 200);
  const page = Number(one(raw.page)) || 1;
  const [result, facets] = await Promise.all([searchArticles({ ...(p as SearchParams), page, pageSize: 12 }), searchFacets()]);
  const active = Object.entries(p).filter(([k, v]) => v && k !== "sort");
  const without = (key: string) => {
    const sp = new URLSearchParams(Object.entries(p).filter(([k, v]) => v && k !== key) as [string, string][]);
    return `${basePath}${sp.size ? `?${sp}` : ""}`;
  };
  const facetLink = (key: string, value: string) => {
    const sp = new URLSearchParams(Object.entries(p).filter(([k, v]) => v && k !== key) as [string, string][]);
    if (p[key] !== value) sp.set(key, value);
    return `${basePath}?${sp}`;
  };

  return (
    <div className="container grid gap-10 py-10 lg:grid-cols-[280px_1fr]">
      <aside aria-label="Filtros" className="lg:sticky lg:top-28 lg:self-start">
        <details className="group rounded-[3px] border border-line bg-white lg:border-0 lg:bg-transparent" open>
          <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-medium lg:hidden">
            <span className="inline-flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" />Filtros {active.length > 0 && `(${active.length})`}</span>
            <span className="text-xs text-ink-muted group-open:hidden">Mostrar</span>
          </summary>
          <form action={basePath} className="space-y-4 p-4 pt-0 lg:p-0">
            <div>
              <label className="label" htmlFor="f-q">Texto libre</label>
              <input id="f-q" name="q" defaultValue={p.q} className="input" placeholder="Título, resumen, palabras clave…" />
            </div>
            {advanced && (
              <>
                {[["title", "Título"], ["author", "Autor (nombre u ORCID)"], ["keyword", "Palabra clave"], ["taxon", "Taxón (incluye subordinados)"], ["region", "Región o país"]].map(([k, l]) => (
                  <div key={k}>
                    <label className="label" htmlFor={`f-${k}`}>{l}</label>
                    <input id={`f-${k}`} name={k} defaultValue={p[k]} className="input" placeholder={k === "taxon" ? "p. ej. Coleoptera" : k === "region" ? "p. ej. Amazonía" : ""} />
                  </div>
                ))}
                <div>
                  <label className="label" htmlFor="f-year">Año</label>
                  <select id="f-year" name="year" defaultValue={p.year ?? ""} className="input">
                    <option value="">Todos</option>
                    {Object.keys(facets.years).sort().reverse().map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </>
            )}
            <div>
              <label className="label" htmlFor="f-type">Tipo de artículo</label>
              <select id="f-type" name="type" defaultValue={p.type ?? ""} className="input">
                <option value="">Todos</option>
                {Object.entries(articleTypeLabel).map(([v, l]) => <option key={v} value={v}>{l}{facets.types[v] ? ` (${facets.types[v]})` : ""}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-disc">Área temática</label>
              <select id="f-disc" name="discipline" defaultValue={p.discipline ?? ""} className="input">
                <option value="">Todas</option>
                {Object.entries(disciplineLabel).map(([v, l]) => <option key={v} value={v}>{l}{facets.disciplines[v] ? ` (${facets.disciplines[v]})` : ""}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-sort">Ordenar por</label>
              <select id="f-sort" name="sort" defaultValue={p.sort ?? "recent"} className="input">
                <option value="recent">Más recientes</option><option value="oldest">Más antiguos</option><option value="title">Título (A–Z)</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button className="btn-primary flex-1">Aplicar</button>
              <Link href={basePath} className="btn-secondary">Limpiar</Link>
            </div>
          </form>
        </details>
        <div className="mt-6 hidden lg:block">
          <h2 className="eyebrow mb-2">Filtros rápidos</h2>
          <ul className="flex flex-wrap gap-1.5">
            {["TAXONOMY", "ZOOLOGY", "BOTANY", "MYCOLOGY", "ECOLOGY", "BIOGEOGRAPHY", "CONSERVATION"].map((d) => (
              <li key={d}><Link href={facetLink("discipline", d)} className={p.discipline === d ? "chip border-forest-500 bg-forest-50 text-forest-800" : "chip hover:border-forest-300"}>{disciplineLabel[d as keyof typeof disciplineLabel]}</Link></li>
            ))}
          </ul>
          {Object.keys(facets.regions).length > 0 && (
            <>
              <h2 className="eyebrow mb-2 mt-5">Regiones</h2>
              <ul className="flex flex-wrap gap-1.5">
                {Object.entries(facets.regions).sort((a, b) => b[1] - a[1]).map(([r, n]) => (
                  <li key={r}><Link href={facetLink("region", r)} className={p.region === r ? "chip border-forest-500 bg-forest-50" : "chip hover:border-forest-300"}>{r} · {n}</Link></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </aside>

      <section aria-live="polite">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <p className="mr-2 text-sm text-ink-muted"><strong className="text-ink">{result.total}</strong> {result.total === 1 ? "artículo" : "artículos"}</p>
          {active.map(([k, v]) => (
            <Link key={k} href={without(k)} className="chip gap-1 border-forest-200 bg-forest-50 text-forest-800 hover:border-forest-400">
              {FIELD_LABELS[k]}: {k === "type" ? articleTypeLabel[v as keyof typeof articleTypeLabel] : k === "discipline" ? disciplineLabel[v as keyof typeof disciplineLabel] : v}
              <X className="h-3 w-3" aria-label="Quitar filtro" />
            </Link>
          ))}
        </div>
        {result.items.length ? (
          <div className="border-t border-line pt-6">{result.items.map((a) => <ArticleCard key={a.id} article={a} />)}</div>
        ) : (
          <div className="rounded-[3px] border border-dashed border-line-strong p-10 text-center">
            <p className="font-serif text-lg">No se encontraron artículos.</p>
            <p className="mt-2 text-sm text-ink-muted">Pruebe con otros términos o elimine algunos filtros.</p>
          </div>
        )}
        <Pagination page={result.page} pages={result.pages} params={p} basePath={basePath} />
      </section>
    </div>
  );
}
