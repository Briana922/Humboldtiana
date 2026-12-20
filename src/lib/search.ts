import "server-only";
import type { ArticleType, Discipline } from "@prisma/client";
import { prisma } from "./prisma";
import { articleCardInclude } from "./articles";
import { normalizeForSearch } from "./format";
import { articleTypeLabel, disciplineLabel } from "./labels";
import { disciplineList, strList } from "./json";

export type SearchParams = {
  q?: string;
  title?: string;
  author?: string;
  keyword?: string;
  taxon?: string;
  region?: string;
  year?: string;
  type?: string;
  discipline?: string;
  sort?: "recent" | "oldest" | "title";
  page?: number;
  pageSize?: number;
};

const isType = (t?: string): t is ArticleType => !!t && t in articleTypeLabel;
const isDiscipline = (d?: string): d is Discipline => !!d && d in disciplineLabel;

/** Busca taxones por nombre e incluye todos sus descendientes (compatible con SQLite y PostgreSQL). */
async function taxonIdsMatching(name: string): Promise<Set<string>> {
  const norm = normalizeForSearch(name);
  const all = await prisma.taxon.findMany({
    select: { id: true, parentId: true, scientificName: true, commonName: true },
  });
  const byParent = new Map<string | null, string[]>();
  for (const t of all) {
    const arr = byParent.get(t.parentId) ?? [];
    arr.push(t.id);
    byParent.set(t.parentId, arr);
  }
  const result = new Set<string>();
  const queue: string[] = [];
  for (const t of all) {
    if (normalizeForSearch(`${t.scientificName} ${t.commonName ?? ""}`).includes(norm)) {
      result.add(t.id);
      queue.push(t.id);
    }
  }
  while (queue.length) {
    const cur = queue.shift()!;
    for (const childId of byParent.get(cur) ?? []) {
      if (!result.has(childId)) {
        result.add(childId);
        queue.push(childId);
      }
    }
  }
  return result;
}

export async function searchArticles(p: SearchParams) {
  const yearNum = Number(p.year);
  const [candidates, matchedTaxa] = await Promise.all([
    prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        ...(isType(p.type) ? { type: p.type } : {}),
        ...(Number.isInteger(yearNum) && yearNum > 1900
          ? { publishedAt: { gte: new Date(Date.UTC(yearNum, 0, 1)), lt: new Date(Date.UTC(yearNum + 1, 0, 1)) } }
          : {}),
      },
      include: {
        ...articleCardInclude,
        taxa: { select: { taxonId: true } },
        localities: { select: { country: true, region: true } },
      },
      orderBy: p.sort === "oldest" ? { publishedAt: "asc" } : p.sort === "title" ? { title: "asc" } : { publishedAt: "desc" },
    }),
    p.taxon?.trim() ? taxonIdsMatching(p.taxon.trim()) : Promise.resolve(null),
  ]);

  const qTerms = p.q?.trim() ? normalizeForSearch(p.q).split(/\s+/).filter((t) => t.length > 1).slice(0, 8) : [];
  const titleNorm = p.title?.trim() ? normalizeForSearch(p.title) : null;
  const authorParts = p.author?.trim() ? normalizeForSearch(p.author).split(/\s+/).filter(Boolean) : [];
  const keywordNorm = p.keyword?.trim() ? normalizeForSearch(p.keyword) : null;
  const regionNorm = p.region?.trim() ? normalizeForSearch(p.region) : null;
  const discFilter = isDiscipline(p.discipline) ? p.discipline : null;

  const filtered = candidates.filter((a) => {
    if (qTerms.length && !qTerms.every((t) => a.searchText.includes(t))) return false;
    if (titleNorm && !normalizeForSearch(`${a.title} ${a.titleEn ?? ""}`).includes(titleNorm)) return false;
    if (authorParts.length) {
      const ok = a.authors.some((x) => {
        const hay = normalizeForSearch(`${x.author.givenName} ${x.author.familyName} ${x.author.orcid ?? ""}`);
        return authorParts.every((part) => hay.includes(part));
      });
      if (!ok) return false;
    }
    if (keywordNorm) {
      const kwHay = normalizeForSearch([...strList(a.keywords), ...strList(a.keywordsEn)].join(" ")) + " " + a.searchText;
      if (!kwHay.includes(keywordNorm)) return false;
    }
    if (matchedTaxa && !a.taxa.some((t) => matchedTaxa.has(t.taxonId))) return false;
    if (regionNorm) {
      const regList = strList(a.regions).map(normalizeForSearch);
      const locMatch = a.localities.some((l) => normalizeForSearch(`${l.country} ${l.region ?? ""}`).includes(regionNorm));
      if (!regList.some((r) => r.includes(regionNorm)) && !locMatch && !a.searchText.includes(regionNorm)) return false;
    }
    if (discFilter && !disciplineList(a.disciplines).includes(discFilter)) return false;
    return true;
  });

  const total = filtered.length;
  const pageSize = Math.min(Math.max(p.pageSize ?? 10, 1), 50);
  const page = Math.max(p.page ?? 1, 1);
  const items = filtered.slice((page - 1) * pageSize, page * pageSize);
  return { total, items, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

/** Facetas para los filtros (conteos sobre artículos publicados). */
export async function searchFacets() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    select: { type: true, disciplines: true, regions: true, publishedAt: true },
  });
  const count = <K extends string>(keys: K[]) => keys.reduce<Record<string, number>>((acc, k) => ((acc[k] = (acc[k] ?? 0) + 1), acc), {});
  return {
    types: count(articles.map((a) => a.type)),
    disciplines: count(articles.flatMap((a) => disciplineList(a.disciplines))),
    regions: count(articles.flatMap((a) => strList(a.regions))),
    years: count(articles.filter((a) => a.publishedAt).map((a) => String(a.publishedAt!.getUTCFullYear()))),
  };
}
