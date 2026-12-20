import { prisma } from "@/lib/prisma";
import { handler, HttpError, json } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const taxon = await prisma.taxon.findUnique({
    where: { id },
    include: {
      children: { orderBy: { scientificName: "asc" } },
      articles: { where: { article: { status: "PUBLISHED" } }, include: { article: { select: { id: true, slug: true, title: true, doi: true } } } },
      records: { include: { locality: true } },
    },
  });
  if (!taxon) throw new HttpError(404, "Taxón no encontrado");
  const lineage = [];
  let parentId = taxon.parentId;
  while (parentId) {
    const p = await prisma.taxon.findUnique({ where: { id: parentId }, select: { id: true, scientificName: true, rank: true, parentId: true } });
    if (!p) break;
    lineage.unshift(p);
    parentId = p.parentId;
  }
  return json({ ...taxon, lineage });
});
