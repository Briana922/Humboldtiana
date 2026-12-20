import { handler, json } from "@/lib/api";
import { getMapFeatures } from "@/server/map";

/** GET /api/map — GeoJSON FeatureCollection con localidades, registros y expediciones. */
export const GET = handler(async () => json(await getMapFeatures(), { headers: { "Content-Type": "application/geo+json" } }));
