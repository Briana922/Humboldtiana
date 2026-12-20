import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { site } from "./site";
import type { CitationData } from "./citation";
import { normalizeForSearch } from "./format";
import { stripInline } from "./rich-text";
import { strList } from "./json";

export const articleCardInclude = {
  authors: { include: { author: true }, orderBy: { order: "asc" } },
  issue: { include: { volume: true } },
  figures: { orderBy: { order: "asc" }, take: 1, select: { imageUrl: true, altText: true } },
} satisfies Prisma.ArticleInclude;

export type ArticleCardData = Prisma.ArticleGetPayload<{ include: typeof articleCardInclude }>;

export const articleFullInclude = {
  authors: { include: { author: true }, orderBy: { order: "asc" } },
  issue: { include: { volume: true } },
  figures: { orderBy: { order: "asc" } },
  tables: { orderBy: { order: "asc" } },
  references: { orderBy: { order: "asc" } },
  supplementary: { include: { file: true } },
  taxa: { include: { taxon: true } },
  localities: true,
  records: { include: { taxon: true, locality: true } },
} satisfies Prisma.ArticleInclude;

export type ArticleFull = Prisma.ArticleGetPayload<{ include: typeof articleFullInclude }>;

export const publishedWhere: Prisma.ArticleWhereInput = { status: "PUBLISHED" };

export function articleUrl(a: { slug: string }) {
  return `/articulos/${a.slug}`;
}
export function absoluteUrl(path: string) {
  return `${site.url}${path}`;
}

export function toCitationData(a: ArticleCardData): CitationData {
  return {
    id: a.id,
    title: stripInline(a.title),
    authors: a.authors.map((x) => ({ givenName: x.author.givenName, familyName: x.author.familyName, orcid: x.author.orcid })),
    year: (a.publishedAt ?? a.createdAt).getUTCFullYear(),
    journal: "Humboldtiana",
    journalAbbrev: "Humboldtiana",
    volume: a.issue?.volume.number,
    issue: a.issue?.number,
    firstPage: a.firstPage,
    lastPage: a.lastPage,
    doi: a.doi,
    url: absoluteUrl(articleUrl(a)),
    publishedAt: a.publishedAt,
    abstract: a.abstract,
    keywords: strList(a.keywords),
    language: a.language,
    issn: site.eissn,
    publisher: site.publisher,
  };
}

/** Recalcula el texto normalizado de búsqueda de un artículo. */
export async function refreshSearchText(articleId: string) {
  const a = await prisma.article.findUnique({
    where: { id: articleId },
    include: { authors: { include: { author: true } }, taxa: { include: { taxon: true } }, localities: true },
  });
  if (!a) return;
  const text = [
    a.title, a.titleEn, a.abstract, a.abstractEn, ...strList(a.keywords), ...strList(a.keywordsEn), ...strList(a.regions),
    ...a.authors.map((x) => `${x.author.givenName} ${x.author.familyName}`),
    ...a.taxa.map((t) => t.taxon.scientificName),
    ...a.localities.map((l) => `${l.name} ${l.region ?? ""} ${l.country}`),
  ].filter(Boolean).join(" \n ");
  await prisma.article.update({ where: { id: articleId }, data: { searchText: normalizeForSearch(text) } });
}
