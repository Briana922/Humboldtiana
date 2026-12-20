import { prisma } from "@/lib/prisma";
import { handler, HttpError, json } from "@/lib/api";
import { providers } from "@/lib/taxonomy/providers";

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/taxa/:id/external?source=gbif|col|inaturalist
 * Consulta la fuente externa y guarda el identificador encontrado en taxa.externalIds.
 * Los taxones DEMO no se consultan (no existen en fuentes reales).
 */
export const GET = handler(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const source = new URL(req.url).searchParams.get("source") ?? "gbif";
  const provider = providers.find((p) => p.id === source);
  if (!provider) throw new HttpError(400, "Fuente no admitida");
  const taxon = await prisma.taxon.findUnique({ where: { id } });
  if (!taxon) throw new HttpError(404, "Taxón no encontrado");
  if (taxon.isDemo) return json({ match: null, note: "Taxón DEMO ficticio: no se consulta en fuentes externas." });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const match = await provider.match(taxon.scientificName, ctrl.signal);
    if (match) {
      const ext = (taxon.externalIds as Record<string, string>) ?? {};
      await prisma.taxon.update({ where: { id }, data: { externalIds: { ...ext, [match.source]: match.id } } });
    }
    return json({ match });
  } catch {
    throw new HttpError(502, `No se pudo consultar ${provider.label}`);
  } finally {
    clearTimeout(timer);
  }
});
