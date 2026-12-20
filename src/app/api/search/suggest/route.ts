import { prisma } from "@/lib/prisma";
import { handler, json } from "@/lib/api";
import { normalizeForSearch } from "@/lib/format";
import { stripInline } from "@/lib/rich-text";

/** GET /api/search/suggest?q=... — sugerencias rápidas de artículos, taxones y autores. */
export const GET = handler(async (req: Request) => {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return json({ articles: [], taxa: [], authors: [] });

  const norm = normalizeForSearch(q);
  const [articles, allTaxa, allAuthors] = await Promise.all([
    prisma.article.findMany({
      where: { status: "PUBLISHED", searchText: { contains: norm } },
      select: { slug: true, title: true, type: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 5,
    }),
    prisma.taxon.findMany({
      select: { id: true, scientificName: true, commonName: true, rank: true },
      orderBy: { scientificName: "asc" },
    }),
    prisma.author.findMany({
      select: { slug: true, givenName: true, familyName: true, affiliation: true },
      orderBy: { familyName: "asc" },
    }),
  ]);

  const taxa = allTaxa
    .filter((t) => normalizeForSearch(`${t.scientificName} ${t.commonName ?? ""}`).includes(norm))
    .slice(0, 4);

  const authors = allAuthors
    .filter((a) => normalizeForSearch(`${a.givenName} ${a.familyName} ${a.affiliation ?? ""}`).includes(norm))
    .slice(0, 3);

  return json({
    articles: articles.map((a) => ({
      slug: a.slug,
      title: stripInline(a.title),
      year: a.publishedAt?.getUTCFullYear() ?? null,
    })),
    taxa,
    authors: authors.map((a) => ({ slug: a.slug, name: `${a.givenName} ${a.familyName}`, affiliation: a.affiliation })),
  });
});
