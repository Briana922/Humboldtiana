import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { articleCardInclude } from "@/lib/articles";
import { descendantIds, lineage } from "@/server/taxa";
import { rankLabel, taxonRoleLabel } from "@/lib/labels";
import { formatDate } from "@/lib/format";
import { providers } from "@/lib/taxonomy/providers";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ArticleCard } from "@/components/ArticleCard";
import { DemoBadge } from "@/components/DemoBadge";
import { MapView } from "@/components/map/MapView";
import { toMapData } from "@/server/map-points";

type Props = { params: Promise<{ id: string }> };
const italic = (rank: string) => ["GENUS", "SPECIES", "SUBSPECIES"].includes(rank);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await prisma.taxon.findUnique({ where: { id: (await params).id } });
  return t ? { title: `${t.scientificName} (${rankLabel[t.rank]})` } : {};
}

export default async function TaxonPage({ params }: Props) {
  const { id } = await params;
  const taxon = await prisma.taxon.findUnique({ where: { id }, include: { children: { orderBy: { scientificName: "asc" }, include: { _count: { select: { children: true } } } } } });
  if (!taxon) notFound();
  const ids = await descendantIds(id);
  const [line, articles, records, roles] = await Promise.all([
    lineage(taxon.parentId),
    prisma.article.findMany({ where: { status: "PUBLISHED", taxa: { some: { taxonId: { in: ids } } } }, include: articleCardInclude, orderBy: { publishedAt: "desc" } }),
    prisma.speciesRecord.findMany({ where: { taxonId: { in: ids } }, include: { taxon: true, locality: true, article: { select: { slug: true, title: true } } }, orderBy: { eventDate: "desc" } }),
    prisma.articleTaxon.findMany({ where: { taxonId: id } }),
  ]);
  const localities = Array.from(new Map(records.map((r) => [r.localityId, { ...r.locality, article: r.article, records: records.filter((x) => x.localityId === r.localityId).map((x) => ({ taxon: { id: x.taxon.id, scientificName: x.taxon.scientificName } })) }])).values());
  const mapData = toMapData(localities);
  const ext = (taxon.externalIds ?? {}) as Record<string, string>;
  const name = <span className={italic(taxon.rank) ? "italic" : ""}>{taxon.scientificName}</span>;

  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ href: "/biodiversidad", label: "Biodiversidad" }, ...line.map((l) => ({ href: `/biodiversidad/${l.id}`, label: l.scientificName })), { label: taxon.scientificName }]} />
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <p className="eyebrow mb-2">{rankLabel[taxon.rank]} {taxon.isDemo && <DemoBadge label="Taxón DEMO ficticio" />}</p>
          <h1 className="font-serif text-4xl font-semibold md:text-5xl">{name}</h1>
          {taxon.authorship && <p className="mt-2 font-serif text-lg text-ink-muted">{taxon.authorship}</p>}
          {taxon.commonName && <p className="mt-1 text-ink-muted">{taxon.commonName}</p>}

          <nav aria-label="Clasificación" className="mt-6 rounded-[3px] border border-line bg-white p-4">
            <h2 className="eyebrow mb-3">Clasificación</h2>
            <ol className="space-y-1 text-sm">
              {line.map((l, i) => (
                <li key={l.id} style={{ paddingLeft: i * 14 }} className="flex gap-2">
                  <span className="w-28 shrink-0 font-sans text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink-faint">{rankLabel[l.rank as keyof typeof rankLabel]}</span>
                  <Link href={`/biodiversidad/${l.id}`} className={`link ${italic(l.rank) ? "italic" : ""}`}>{l.scientificName}</Link>
                </li>
              ))}
              <li style={{ paddingLeft: line.length * 14 }} className="flex gap-2 font-semibold">
                <span className="w-28 shrink-0 font-sans text-[10.5px] font-semibold uppercase tracking-[0.06em] text-forest-700">{rankLabel[taxon.rank]}</span>{name}
              </li>
            </ol>
          </nav>

          {(taxon.description || taxon.distribution) && (
            <section className="mt-8 space-y-4 text-ink-soft">
              {taxon.description && <div><h2 className="eyebrow mb-1">Descripción</h2><p className="leading-relaxed">{taxon.description}</p></div>}
              {taxon.distribution && <div><h2 className="eyebrow mb-1">Distribución</h2><p className="leading-relaxed">{taxon.distribution}</p></div>}
            </section>
          )}

          {taxon.children.length > 0 && (
            <section className="mt-8">
              <h2 className="eyebrow mb-3">Taxones subordinados ({taxon.children.length})</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {taxon.children.map((c) => (
                  <li key={c.id}><Link href={`/biodiversidad/${c.id}`} className="flex items-center justify-between rounded-[3px] border border-line bg-white px-4 py-3 hover:border-forest-300">
                    <span className={italic(c.rank) ? "font-serif italic" : "font-medium"}>{c.scientificName} {c.isDemo && <DemoBadge />}</span>
                    <span className="font-mono text-[10px] uppercase text-ink-faint">{rankLabel[c.rank]}</span>
                  </Link></li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10">
            <h2 className="section-title mb-4">Distribución y registros</h2>
            {mapData.points.length ? <MapView points={mapData.points} height={380} /> : <p className="rounded-[3px] border border-dashed border-line-strong p-6 text-sm text-ink-muted">Aún no hay registros georreferenciados para este taxón.</p>}
            {records.length > 0 && (
              <div className="mt-4 overflow-x-auto rounded-[3px] border border-line bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-paper-warm text-left"><tr><th className="px-3 py-2">Taxón</th><th className="px-3 py-2">Localidad</th><th className="px-3 py-2">Fecha</th><th className="px-3 py-2">Base del registro</th><th className="px-3 py-2">N.º catálogo</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {records.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 italic">{r.taxon.scientificName}</td>
                        <td className="px-3 py-2"><Link className="link" href={`/mapa/localidades/${r.localityId}`}>{r.locality.name}</Link></td>
                        <td className="px-3 py-2 whitespace-nowrap">{formatDate(r.eventDate)}</td>
                        <td className="px-3 py-2 font-mono text-xs">{r.basisOfRecord}{r.individualCount ? ` · n=${r.individualCount}` : ""}</td>
                        <td className="px-3 py-2 font-mono text-xs">{r.catalogNumber ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="mt-10">
            <h2 className="section-title mb-4">Artículos relacionados ({articles.length})</h2>
            {roles.length > 0 && <p className="mb-4 text-sm text-ink-muted">Papel del taxón: {roles.map((r) => taxonRoleLabel[r.role]).join(", ")}.</p>}
            <div className="border-t border-line pt-6">{articles.map((a) => <ArticleCard key={a.id} article={a} />)}</div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          {taxon.imageUrl && (
            <figure className="overflow-hidden rounded-[3px] border border-line bg-white">
              <Image src={taxon.imageUrl} alt={`Ilustración de ${taxon.scientificName}`} width={400} height={300} className="h-auto w-full" />
              <figcaption className="border-t border-line px-4 py-2 text-xs text-ink-muted">{taxon.imageCredit}</figcaption>
            </figure>
          )}
          <div className="rounded-[3px] border border-line bg-white p-5 text-sm">
            <h2 className="eyebrow mb-3">Fuentes externas</h2>
            {taxon.isDemo ? (
              <p className="text-ink-muted">Taxón ficticio: no existe en fuentes externas.</p>
            ) : (
              <ul className="space-y-2">
                {providers.map((p) => (
                  <li key={p.id}>
                    <a href={ext[p.id] ? undefined : p.searchUrl(taxon.scientificName)} className="link inline-flex items-center gap-1.5" rel="noopener" target="_blank">
                      {p.label}<ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    {ext[p.id] && <span className="ml-2 font-mono text-xs text-ink-muted">ID {ext[p.id]}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[[articles.length, "artículos"], [records.length, "registros"], [localities.length, "localidades"]].map(([n, l]) => (
              <div key={l as string} className="rounded-[3px] border border-line bg-white p-3"><dd className="font-serif text-2xl text-forest-800">{n}</dd><dt className="text-xs text-ink-muted">{l}</dt></div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}
