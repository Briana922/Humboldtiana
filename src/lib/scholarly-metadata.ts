import type { Metadata } from "next";
import type { ArticleFull } from "./articles";
import { absoluteUrl, articleUrl } from "./articles";
import { site } from "./site";
import { articleTypeEn } from "./labels";
import { isoDate } from "./format";
import { isDemoOrcid } from "./orcid";
import { stripInline } from "./rich-text";
import { strList } from "./json";

const ymd = (d?: Date | null) => (d ? d.toISOString().slice(0, 10).replace(/-/g, "/") : undefined);

/**
 * Metadatos para buscadores académicos:
 *  - Highwire Press `citation_*` (Google Scholar)
 *  - Dublin Core `DC.*`
 *  - Open Graph / Twitter
 */
export function articleMetadata(a: ArticleFull): Metadata {
  const title = stripInline(a.title);
  const abstract = stripInline(a.abstract);
  const keywords = strList(a.keywords);
  const url = absoluteUrl(articleUrl(a));
  const pdfUrl = absoluteUrl(`/api/articles/${a.id}/pdf`);
  const authors = a.authors.map((x) => `${x.author.familyName}, ${x.author.givenName}`);
  const other: Record<string, string | string[]> = {
    citation_title: title,
    citation_author: authors,
    citation_journal_title: "Humboldtiana",
    citation_journal_abbrev: "Humboldtiana",
    citation_publisher: site.publisher,
    citation_language: a.language,
    citation_abstract_html_url: url,
    citation_fulltext_html_url: url,
    citation_pdf_url: pdfUrl,
    citation_keywords: keywords.join("; "),
    "DC.title": title,
    "DC.creator": authors,
    "DC.type": "Text.Serial.Journal",
    "DC.format": "text/html",
    "DC.language": a.language,
    "DC.rights": site.license.url,
    "DC.publisher": site.publisher,
    "DC.subject": keywords,
    "DC.description": abstract,
    "DC.source": "Humboldtiana",
    "DC.identifier": a.doi ? `doi:${a.doi}` : url,
  };
  const affiliations = a.authors.map((x) => x.affiliation ?? x.author.affiliation).filter(Boolean) as string[];
  if (affiliations.length) other.citation_author_institution = affiliations;
  if (a.publishedAt) {
    other.citation_publication_date = ymd(a.publishedAt)!;
    other.citation_online_date = ymd(a.publishedAt)!;
    other["DC.date"] = isoDate(a.publishedAt)!;
  }
  if (a.issue) {
    other.citation_volume = String(a.issue.volume.number);
    other.citation_issue = String(a.issue.number);
    other["DC.source.volume"] = String(a.issue.volume.number);
    other["DC.source.issue"] = String(a.issue.number);
  }
  if (a.firstPage) other.citation_firstpage = String(a.firstPage);
  if (a.lastPage) other.citation_lastpage = String(a.lastPage);
  if (a.doi) other.citation_doi = a.doi;
  if (site.eissn) other.citation_issn = site.eissn;

  return {
    title,
    description: abstract.slice(0, 300),
    keywords,
    alternates: { canonical: url },
    authors: a.authors.map((x) => ({ name: `${x.author.givenName} ${x.author.familyName}` })),
    openGraph: {
      type: "article",
      url,
      title,
      description: abstract.slice(0, 300),
      siteName: site.name,
      locale: "es_ES",
      publishedTime: a.publishedAt?.toISOString(),
      authors: a.authors.map((x) => `${x.author.givenName} ${x.author.familyName}`),
      tags: keywords,
      images: a.figures[0] ? [{ url: absoluteUrl(a.figures[0].imageUrl) }] : [{ url: absoluteUrl("/opengraph-image") }],
    },
    twitter: { card: "summary_large_image", title, description: abstract.slice(0, 200) },
    other,
  };
}

/** JSON-LD Schema.org/ScholarlyArticle */
export function articleJsonLd(a: ArticleFull) {
  const title = stripInline(a.title);
  const abstract = stripInline(a.abstract);
  const keywords = strList(a.keywords);
  const url = absoluteUrl(articleUrl(a));
  return {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    "@id": url,
    url,
    headline: title,
    name: title,
    alternativeHeadline: a.titleEn ?? undefined,
    description: abstract,
    abstract,
    inLanguage: a.language,
    keywords: keywords.join(", "),
    genre: articleTypeEn[a.type],
    datePublished: isoDate(a.publishedAt),
    dateCreated: isoDate(a.receivedAt),
    dateModified: a.updatedAt.toISOString(),
    isAccessibleForFree: true,
    license: site.license.url,
    pageStart: a.firstPage ?? undefined,
    pageEnd: a.lastPage ?? undefined,
    identifier: a.doi
      ? [{ "@type": "PropertyValue", propertyID: "DOI", value: a.doi, ...(a.doiIsExample ? { description: "DOI de ejemplo (no registrado)" } : {}) }]
      : undefined,
    sameAs: a.doi && !a.doiIsExample ? `https://doi.org/${a.doi}` : undefined,
    author: a.authors.map((x) => ({
      "@type": "Person",
      name: `${x.author.givenName} ${x.author.familyName}`,
      givenName: x.author.givenName,
      familyName: x.author.familyName,
      ...(x.author.orcid && !isDemoOrcid(x.author.orcid) ? { identifier: `https://orcid.org/${x.author.orcid}` } : {}),
      affiliation: x.affiliation ?? x.author.affiliation ? { "@type": "Organization", name: x.affiliation ?? x.author.affiliation } : undefined,
    })),
    about: a.taxa.map((t) => ({ "@type": "Taxon", name: t.taxon.scientificName, taxonRank: t.taxon.rank.toLowerCase() })),
    spatialCoverage: a.localities.map((l) => ({
      "@type": "Place",
      name: l.name,
      geo: { "@type": "GeoCoordinates", latitude: l.latitude, longitude: l.longitude, elevation: l.elevationM ?? undefined },
    })),
    citation: a.references.map((r) => ({ "@type": "CreativeWork", name: r.text, ...(r.doi ? { identifier: r.doi } : {}) })),
    isPartOf: a.issue
      ? {
          "@type": "PublicationIssue",
          issueNumber: a.issue.number,
          datePublished: isoDate(a.issue.publishedAt),
          isPartOf: {
            "@type": "PublicationVolume",
            volumeNumber: a.issue.volume.number,
            isPartOf: { "@type": "Periodical", name: "Humboldtiana", ...(site.eissn ? { issn: site.eissn } : {}), publisher: { "@type": "Organization", name: site.publisher } },
          },
        }
      : undefined,
    publisher: { "@type": "Organization", name: site.publisher },
  };
}
