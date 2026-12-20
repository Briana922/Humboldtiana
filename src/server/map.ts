import "server-only";
import { prisma } from "@/lib/prisma";

export type MapFeatureProps = {
  id: string;
  name: string;
  kind: string;
  country: string;
  region: string | null;
  elevation: number | null;
  isDemo: boolean;
  article: { slug: string; title: string } | null;
  taxa: { id: string; name: string; count: number | null }[];
};

export async function getMapFeatures() {
  const localities = await prisma.locality.findMany({
    where: { OR: [{ article: { status: "PUBLISHED" } }, { articleId: null }] },
    include: { article: { select: { slug: true, title: true } }, records: { include: { taxon: { select: { id: true, scientificName: true } } } } },
  });
  const features = localities.flatMap((l) => {
    const props: MapFeatureProps = {
      id: l.id, name: l.name, kind: l.kind, country: l.country, region: l.region, elevation: l.elevationM, isDemo: l.isDemo,
      article: l.article, taxa: l.records.map((r) => ({ id: r.taxon.id, name: r.taxon.scientificName, count: r.individualCount })),
    };
    const point = { type: "Feature" as const, geometry: { type: "Point" as const, coordinates: [l.longitude, l.latitude] }, properties: props };
    return l.geometry ? [point, { type: "Feature" as const, geometry: l.geometry as { type: string; coordinates: unknown }, properties: props }] : [point];
  });
  return { type: "FeatureCollection" as const, features };
}
