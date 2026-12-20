import { handler, json } from "@/lib/api";
import { searchArticles } from "@/lib/search";

/** GET /api/articles?q=&author=&keyword=&taxon=&region=&year=&type=&discipline=&page= */
export const GET = handler(async (req: Request) => {
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const result = await searchArticles({ ...sp, page: Number(sp.page) || 1, pageSize: Number(sp.pageSize) || 20, sort: sp.sort as "recent" });
  return json({
    ...result,
    items: result.items.map((a) => ({
      id: a.id, slug: a.slug, title: a.title, type: a.type, doi: a.doi, doiIsExample: a.doiIsExample,
      publishedAt: a.publishedAt, volume: a.issue?.volume.number, issue: a.issue?.number, firstPage: a.firstPage, lastPage: a.lastPage,
      authors: a.authors.map((x) => ({ name: `${x.author.givenName} ${x.author.familyName}`, orcid: x.author.orcid })),
      keywords: a.keywords, isDemo: a.isDemo,
    })),
  });
});
