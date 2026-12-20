import { prisma } from "@/lib/prisma";
import { handler, json } from "@/lib/api";
import { normalizeForSearch } from "@/lib/format";

export const GET = handler(async (req: Request) => {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  const authors = await prisma.author.findMany({
    where: { articles: { some: { article: { status: "PUBLISHED" } } } },
    select: { id: true, slug: true, givenName: true, familyName: true, orcid: true, affiliation: true, country: true, isDemo: true, _count: { select: { articles: true } } },
    orderBy: { familyName: "asc" },
  });
  if (!q) return json(authors);
  const norm = normalizeForSearch(q);
  return json(authors.filter((a) => normalizeForSearch(`${a.givenName} ${a.familyName} ${a.affiliation ?? ""}`).includes(norm)));
});
