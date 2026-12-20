/**
 * Generación de citas: APA 7, Vancouver, BibTeX y RIS.
 * Funciones puras, sin dependencias de base de datos (probadas en tests/citation.test.ts).
 */
import { initials } from "./format";

export type CitationAuthor = { givenName: string; familyName: string; orcid?: string | null };
export type CitationData = {
  id: string;
  title: string;
  authors: CitationAuthor[];
  year: number;
  journal: string;
  journalAbbrev?: string;
  volume?: number | null;
  issue?: number | null;
  firstPage?: number | null;
  lastPage?: number | null;
  doi?: string | null;
  url?: string | null;
  publishedAt?: Date | null;
  abstract?: string | null;
  keywords?: string[];
  language?: string;
  issn?: string | null;
  publisher?: string;
};

export type CitationFormat = "apa" | "vancouver" | "bibtex" | "ris";
export const CITATION_FORMATS: { id: CitationFormat; label: string; ext: string; mime: string }[] = [
  { id: "apa", label: "APA 7", ext: "txt", mime: "text/plain" },
  { id: "vancouver", label: "Vancouver", ext: "txt", mime: "text/plain" },
  { id: "bibtex", label: "BibTeX", ext: "bib", mime: "application/x-bibtex" },
  { id: "ris", label: "RIS", ext: "ris", mime: "application/x-research-info-systems" },
];

const pageRange = (c: CitationData, sep: string) =>
  c.firstPage ? (c.lastPage && c.lastPage !== c.firstPage ? `${c.firstPage}${sep}${c.lastPage}` : `${c.firstPage}`) : "";

function apaAuthor(a: CitationAuthor) {
  return `${a.familyName}, ${initials(a.givenName)}`;
}

export function toAPA(c: CitationData): string {
  const names = c.authors.map(apaAuthor);
  let authors: string;
  if (names.length === 0) authors = "";
  else if (names.length === 1) authors = names[0];
  else if (names.length <= 20) authors = `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
  else authors = `${names.slice(0, 19).join(", ")}, . . . ${names[names.length - 1]}`;
  const title = c.title.replace(/\.$/, "");
  let src = `${c.journal}`;
  if (c.volume) src += `, ${c.volume}`;
  if (c.issue) src += `(${c.issue})`;
  const pr = pageRange(c, "–");
  if (pr) src += `, ${pr}`;
  const link = c.doi ? ` https://doi.org/${c.doi}` : c.url ? ` ${c.url}` : "";
  return `${authors} (${c.year}). ${title}. ${src}.${link}`.trim();
}

export function toVancouver(c: CitationData): string {
  const names = c.authors.map((a) => `${a.familyName} ${initials(a.givenName).replace(/[.\s]/g, "")}`);
  const authors = names.length > 6 ? `${names.slice(0, 6).join(", ")}, et al` : names.join(", ");
  let s = `${authors}. ${c.title.replace(/\.$/, "")}. ${c.journalAbbrev ?? c.journal}. ${c.year}`;
  if (c.volume) s += `;${c.volume}`;
  if (c.issue) s += `(${c.issue})`;
  const pr = pageRange(c, "-");
  if (pr) s += `:${pr}`;
  s += ".";
  if (c.doi) s += ` doi:${c.doi}`;
  return s;
}

function bibEscape(s: string) {
  return s.replace(/\\/g, "\\textbackslash{}").replace(/([&%$#_{}])/g, "\\$1").replace(/~/g, "\\textasciitilde{}");
}

export function bibtexKey(c: CitationData) {
  const first = c.authors[0]?.familyName ?? "anon";
  const word = c.title.split(/\s+/).find((w) => w.length > 3) ?? "article";
  return `${first}${c.year}${word}`.normalize("NFD").replace(/[^A-Za-z0-9]/g, "").toLowerCase();
}

export function toBibTeX(c: CitationData): string {
  const fields: [string, string | number | undefined | null][] = [
    ["author", c.authors.map((a) => `${bibEscape(a.familyName)}, ${bibEscape(a.givenName)}`).join(" and ")],
    ["title", `{${bibEscape(c.title)}}`],
    ["journal", bibEscape(c.journal)],
    ["year", c.year],
    ["volume", c.volume],
    ["number", c.issue],
    ["pages", pageRange(c, "--") || undefined],
    ["doi", c.doi],
    ["url", c.url],
    ["issn", c.issn],
    ["language", c.language],
    ["keywords", c.keywords?.length ? bibEscape(c.keywords.join(", ")) : undefined],
  ];
  const body = fields
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `  ${k.padEnd(8)} = {${v}}`)
    .join(",\n");
  return `@article{${bibtexKey(c)},\n${body}\n}`;
}

export function toRIS(c: CitationData): string {
  const lines: string[] = ["TY  - JOUR"];
  for (const a of c.authors) lines.push(`AU  - ${a.familyName}, ${a.givenName}`);
  lines.push(`TI  - ${c.title}`);
  lines.push(`T2  - ${c.journal}`);
  lines.push(`JO  - ${c.journalAbbrev ?? c.journal}`);
  lines.push(`PY  - ${c.year}`);
  if (c.publishedAt) {
    const d = c.publishedAt;
    lines.push(`DA  - ${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${String(d.getUTCDate()).padStart(2, "0")}`);
  }
  if (c.volume) lines.push(`VL  - ${c.volume}`);
  if (c.issue) lines.push(`IS  - ${c.issue}`);
  if (c.firstPage) lines.push(`SP  - ${c.firstPage}`);
  if (c.lastPage) lines.push(`EP  - ${c.lastPage}`);
  if (c.issn) lines.push(`SN  - ${c.issn}`);
  if (c.doi) lines.push(`DO  - ${c.doi}`);
  if (c.url) lines.push(`UR  - ${c.url}`);
  if (c.language) lines.push(`LA  - ${c.language}`);
  if (c.publisher) lines.push(`PB  - ${c.publisher}`);
  for (const k of c.keywords ?? []) lines.push(`KW  - ${k}`);
  if (c.abstract) lines.push(`AB  - ${c.abstract.replace(/\s+/g, " ")}`);
  lines.push("ER  - ");
  return lines.join("\r\n") + "\r\n";
}

export function formatCitation(c: CitationData, format: CitationFormat): string {
  switch (format) {
    case "apa": return toAPA(c);
    case "vancouver": return toVancouver(c);
    case "bibtex": return toBibTeX(c);
    case "ris": return toRIS(c);
  }
}
