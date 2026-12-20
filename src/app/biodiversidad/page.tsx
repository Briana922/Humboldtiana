import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { taxonTree } from "@/server/taxa";
import { rankLabel } from "@/lib/labels";
import { normalizeForSearch } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { TaxonTree } from "@/components/TaxonTree";

export const metadata: Metadata = { title: "Explorar biodiversidad", description: "Árbol taxonómico de los organismos estudiados en los artículos de Humboldtiana." };
export const dynamic = "force-dynamic";

export default async function BiodiversityPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const [roots, allTaxa, newTaxa] = await Promise.all([
    taxonTree(),
    q?.trim() ? prisma.taxon.findMany({ orderBy: { scientificName: "asc" } }) : Promise.resolve([]),
    prisma.articleTaxon.findMany({ where: { role: { in: ["NEW_TAXON", "NEW_RECORD"] }, article: { status: "PUBLISHED" } }, include: { taxon: true, article: { select: { slug: true, title: true } } } }),
  ]);
  const matches = q?.trim()
    ? allTaxa.filter((t) => normalizeForSearch(`${t.scientificName} ${t.commonName ?? ""}`).includes(normalizeForSearch(q))).slice(0, 30)
    : [];
  return (
    <>
      <PageHeader eyebrow="Característica diferencial" title="Explorar la biodiversidad publicada" lead="Navegue los organismos estudiados en los artículos de HUMBOLDTIANA desde el reino hasta la especie. Cada taxón reúne sus artículos, registros georreferenciados, distribución y enlaces a GBIF, Catalogue of Life e iNaturalist.">
        <form className="mt-6 flex max-w-lg gap-2" role="search">
          <input name="q" defaultValue={q} className="input" placeholder="Nombre científico o común (p. ej. Scarabaeidae, colibríes)" aria-label="Buscar taxón" />
          <button className="btn-primary">Buscar</button>
        </form>
      </PageHeader>
      <div className="container grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <section aria-labelledby="arbol">
          {q && (
            <div className="mb-8 rounded-[3px] border border-line bg-white p-5">
              <h2 className="eyebrow mb-3">Resultados para «{q}»</h2>
              {matches.length ? (
                <ul className="grid gap-2 sm:grid-cols-2">{matches.map((t) => (
                  <li key={t.id}><Link href={`/biodiversidad/${t.id}`} className="link"><em>{t.scientificName}</em></Link> <span className="text-xs text-ink-muted">{rankLabel[t.rank]}{t.commonName ? ` · ${t.commonName}` : ""}</span></li>
                ))}</ul>
              ) : <p className="text-sm text-ink-muted">Sin coincidencias.</p>}
            </div>
          )}
          <h2 id="arbol" className="section-title mb-5">Árbol taxonómico</h2>
          <div className="rounded-[3px] border border-line bg-white p-4 md:p-6"><TaxonTree roots={roots} /></div>
          <p className="mt-3 text-xs text-ink-muted">Los números indican los artículos asociados a cada rama. Las especies marcadas DEMO son ficticias.</p>
        </section>
        <aside className="space-y-6">
          <div className="rounded-[3px] border border-line bg-white p-5">
            <h2 className="eyebrow mb-3">Taxones nuevos y nuevos registros</h2>
            <ul className="space-y-3 text-sm">
              {newTaxa.map((t) => (
                <li key={`${t.articleId}-${t.taxonId}`}>
                  <Link href={`/biodiversidad/${t.taxonId}`} className="font-serif italic hover:text-forest-700">{t.taxon.scientificName}</Link>
                  <span className="ml-2 chip">{t.role === "NEW_TAXON" ? "Taxón nuevo" : "Nuevo registro"}</span>
                  <Link href={`/articulos/${t.article.slug}`} className="mt-1 block text-xs text-ink-muted hover:underline">{t.article.title.replace(/\*/g, "")}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-paper-warm p-5 text-sm text-ink-soft">
            <h2 className="eyebrow mb-2">Estándares abiertos (GBIF / Darwin Core)</h2>
            <p>Cada taxón almacena identificadores externos (GBIF, Catalogue of Life, iNaturalist) y todos los registros publicados pueden descargarse en formato Darwin Core.</p>
            <a href="/api/biodiversidad/dwc" className="btn-primary btn-sm mt-4 w-full">Descargar Darwin Core (CSV)</a>
          </div>
        </aside>
      </div>
    </>
  );
}
