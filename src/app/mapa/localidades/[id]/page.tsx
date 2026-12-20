import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { articleCardInclude } from "@/lib/articles";
import { localityKindLabel, rankLabel } from "@/lib/labels";
import { formatCoord, formatDate } from "@/lib/format";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ArticleCard } from "@/components/ArticleCard";
import { DemoBadge } from "@/components/DemoBadge";
import { MapView } from "@/components/map/MapView";
import { toMapData } from "@/server/map-points";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await prisma.locality.findUnique({ where: { id: (await params).id } });
  return l ? { title: l.name } : {};
}

export default async function LocalityPage({ params }: Props) {
  const { id } = await params;
  const loc = await prisma.locality.findUnique({ where: { id }, include: { records: { include: { taxon: true } }, article: { include: articleCardInclude } } });
  if (!loc) notFound();
  const nearby = await prisma.locality.findMany({
    where: { id: { not: id }, latitude: { gte: loc.latitude - 1, lte: loc.latitude + 1 }, longitude: { gte: loc.longitude - 1, lte: loc.longitude + 1 } },
    include: { article: { select: { slug: true, title: true } } },
    take: 20,
  });
  const map = toMapData([loc, ...nearby]);
  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ href: "/mapa", label: "Mapa" }, { label: loc.name }]} />
      <p className="eyebrow mb-2">{localityKindLabel[loc.kind]} {loc.isDemo && <DemoBadge />}</p>
      <h1 className="text-3xl font-semibold md:text-4xl">{loc.name}</h1>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <div><dt className="eyebrow">Coordenadas</dt><dd className="font-mono">{formatCoord(loc.latitude, loc.longitude)}</dd></div>
        {loc.elevationM && <div><dt className="eyebrow">Altitud</dt><dd>{loc.elevationM} m</dd></div>}
        <div><dt className="eyebrow">Región</dt><dd>{loc.region ? `${loc.region}, ` : ""}{loc.country}</dd></div>
      </dl>
      {loc.description && <p className="mt-4 max-w-3xl text-ink-soft">{loc.description}</p>}
      <div className="mt-8"><MapView points={map.points} lines={map.lines} height={400} /></div>
      {loc.records.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title mb-4">Registros en esta localidad</h2>
          <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
            {loc.records.map((r) => (
              <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm">
                <span><Link href={`/biodiversidad/${r.taxonId}`} className="font-serif italic hover:text-forest-700">{r.taxon.scientificName}</Link> <span className="text-xs text-ink-muted">{rankLabel[r.taxon.rank]}</span></span>
                <span className="font-mono text-xs text-ink-muted">{formatDate(r.eventDate)} · {r.basisOfRecord}{r.individualCount ? ` · n=${r.individualCount}` : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {loc.article && (
        <section className="mt-10">
          <h2 className="section-title mb-4">Artículo relacionado</h2>
          <div className="max-w-2xl"><ArticleCard article={loc.article} /></div>
        </section>
      )}
      {nearby.length > 0 && (
        <section className="mt-10">
          <h2 className="eyebrow mb-3">Localidades cercanas (±1°)</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{nearby.map((n) => <li key={n.id}><Link href={`/mapa/localidades/${n.id}`} className="link text-sm">{n.name}</Link></li>)}</ul>
        </section>
      )}
    </div>
  );
}
