import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { localityKindLabel } from "@/lib/labels";
import { PageHeader } from "@/components/PageHeader";
import { MapView } from "@/components/map/MapView";
import { toMapData } from "@/server/map-points";

export const metadata: Metadata = { title: "Mapa de exploración" };
export const dynamic = "force-dynamic";

export default async function MapPage() {
  const locs = await prisma.locality.findMany({
    where: { OR: [{ article: { status: "PUBLISHED" } }, { articleId: null }] },
    include: { article: { select: { slug: true, title: true } }, records: { include: { taxon: { select: { id: true, scientificName: true } } } } },
    orderBy: { name: "asc" },
  });
  const { points, lines } = toMapData(locs);
  const byCountry = locs.reduce<Record<string, typeof locs>>((acc, l) => ((acc[l.country] ??= []).push(l), acc), {});
  return (
    <>
      <PageHeader eyebrow="Cartografía de la biodiversidad" title="Mapa de exploración" lead="Localidades de los artículos, registros de especies, localidades tipo, puntos de muestreo y rutas de expedición. Active o desactive capas con la leyenda y haga clic en un punto para ver sus artículos relacionados." />
      <div className="container py-8">
        <MapView points={points} lines={lines} height="min(70vh, 640px)" />
        <p className="mt-2 text-xs text-ink-muted">Coordenadas en WGS84. Todas las localidades mostradas son DEMO. Datos disponibles como GeoJSON en <a className="link" href="/api/map">/api/map</a>.</p>
        <section className="mt-12">
          <h2 className="section-title mb-6">Localidades por país</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(byCountry).map(([country, list]) => (
              <div key={country} className="rounded-[3px] border border-line bg-white p-5">
                <h3 className="font-serif text-lg font-semibold">{country}</h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {list.map((l) => (
                    <li key={l.id}><Link className="link" href={`/mapa/localidades/${l.id}`}>{l.name}</Link> <span className="block text-xs text-ink-muted">{localityKindLabel[l.kind]}{l.elevationM ? ` · ${l.elevationM} m` : ""}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
