import "server-only";
import type { Locality } from "@prisma/client";
import { localityKindLabel } from "@/lib/labels";
import type { MapLine, MapPoint } from "@/components/map/types";

type Loc = Locality & { article?: { slug: string; title: string } | null; records?: { taxon: { id: string; scientificName: string } }[] };

export function toMapData(locs: Loc[]): { points: MapPoint[]; lines: MapLine[] } {
  const points: MapPoint[] = locs.map((l) => ({
    id: l.id, lat: l.latitude, lon: l.longitude, name: l.name, kind: l.kind, kindLabel: localityKindLabel[l.kind],
    country: l.country, elevation: l.elevationM, href: `/mapa/localidades/${l.id}`, isDemo: l.isDemo,
    articleTitle: l.article?.title, articleHref: l.article ? `/articulos/${l.article.slug}` : undefined,
    taxa: l.records?.map((r) => ({ id: r.taxon.id, name: r.taxon.scientificName })),
  }));
  const lines: MapLine[] = locs
    .filter((l) => (l.geometry as { type?: string } | null)?.type === "LineString")
    .map((l) => ({
      id: `${l.id}-line`, name: l.name, href: `/mapa/localidades/${l.id}`,
      coords: ((l.geometry as { coordinates: [number, number][] }).coordinates).map(([lon, lat]) => [lat, lon] as [number, number]),
    }));
  return { points, lines };
}
