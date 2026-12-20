import { prisma } from "@/lib/prisma";
import { handler, HttpError, json } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const author = await prisma.author.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: {
      id: true, slug: true, givenName: true, familyName: true, orcid: true, affiliation: true, country: true, biography: true, isDemo: true,
      articles: { where: { article: { status: "PUBLISHED" } }, select: { article: { select: { id: true, slug: true, title: true, doi: true, publishedAt: true } } } },
    },
  });
  if (!author) throw new HttpError(404, "Autor no encontrado");
  return json(author);
});
