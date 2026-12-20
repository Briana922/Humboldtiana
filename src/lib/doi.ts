import { site } from "./site";

/**
 * Arquitectura DOI.
 * Patrón: {prefijo}/humboldtiana.{año}.{volumen}.{número}.{secuencia}
 * Mientras la revista no tenga un prefijo asignado por una agencia de registro
 * (Crossref / DataCite), los DOI son EJEMPLOS y no deben enlazarse a doi.org.
 */
export function buildArticleDoi(opts: { year: number; volume: number; issue: number; sequence: number; prefix?: string }) {
  const prefix = opts.prefix ?? site.doi.prefix;
  return `${prefix}/humboldtiana.${opts.year}.${opts.volume}.${opts.issue}.${String(opts.sequence).padStart(3, "0")}`;
}

export function buildIssueDoi(opts: { year: number; volume: number; issue: number; prefix?: string }) {
  const prefix = opts.prefix ?? site.doi.prefix;
  return `${prefix}/humboldtiana.${opts.year}.${opts.volume}.${opts.issue}`;
}

export function doiUrl(doi: string) {
  return `https://doi.org/${doi}`;
}

export function isValidDoiSyntax(doi: string) {
  return /^10\.[0-9A-Za-z]{4,9}\/\S+$/.test(doi);
}
