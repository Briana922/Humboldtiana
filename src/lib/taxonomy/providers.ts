/**
 * Integración con fuentes taxonómicas externas.
 * Cada proveedor implementa la misma interfaz, de modo que pueden añadirse
 * nuevas fuentes (BOLD, NCBI Taxonomy, WoRMS, Tropicos, IPNI, Index Fungorum…)
 * sin cambiar la interfaz de usuario. Los resultados se guardan en `taxa.externalIds`.
 */
export type ExternalTaxonMatch = {
  source: "gbif" | "col" | "inaturalist";
  id: string;
  scientificName: string;
  authorship?: string;
  rank?: string;
  url: string;
  occurrenceCount?: number;
};

export interface TaxonomyProvider {
  id: ExternalTaxonMatch["source"];
  label: string;
  match(name: string, signal?: AbortSignal): Promise<ExternalTaxonMatch | null>;
  searchUrl(name: string): string;
}

const fetchJson = async (url: string, signal?: AbortSignal) => {
  const res = await fetch(url, { signal, headers: { Accept: "application/json" }, next: { revalidate: 86400 } });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
};

export const gbif: TaxonomyProvider = {
  id: "gbif",
  label: "GBIF",
  searchUrl: (name) => `https://www.gbif.org/species/search?q=${encodeURIComponent(name)}`,
  async match(name, signal) {
    const data = await fetchJson(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(name)}`, signal);
    if (!data.usageKey || data.matchType === "NONE") return null;
    const occ = await fetchJson(`https://api.gbif.org/v1/occurrence/search?taxonKey=${data.usageKey}&limit=0`, signal).catch(() => null);
    return {
      source: "gbif",
      id: String(data.usageKey),
      scientificName: data.canonicalName ?? data.scientificName,
      authorship: data.authorship,
      rank: data.rank,
      url: `https://www.gbif.org/species/${data.usageKey}`,
      occurrenceCount: occ?.count,
    };
  },
};

export const catalogueOfLife: TaxonomyProvider = {
  id: "col",
  label: "Catalogue of Life",
  searchUrl: (name) => `https://www.catalogueoflife.org/data/search?q=${encodeURIComponent(name)}`,
  async match(name, signal) {
    const data = await fetchJson(`https://api.checklistbank.org/dataset/3LR/nameusage/search?q=${encodeURIComponent(name)}&limit=1`, signal);
    const u = data?.result?.[0]?.usage;
    if (!u) return null;
    return {
      source: "col",
      id: u.id,
      scientificName: u.name?.scientificName ?? name,
      authorship: u.name?.authorship,
      rank: u.name?.rank,
      url: `https://www.catalogueoflife.org/data/taxon/${u.id}`,
    };
  },
};

export const iNaturalist: TaxonomyProvider = {
  id: "inaturalist",
  label: "iNaturalist",
  searchUrl: (name) => `https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(name)}`,
  async match(name, signal) {
    const data = await fetchJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(name)}&per_page=1`, signal);
    const t = data?.results?.[0];
    if (!t) return null;
    return {
      source: "inaturalist",
      id: String(t.id),
      scientificName: t.name,
      rank: t.rank,
      url: `https://www.inaturalist.org/taxa/${t.id}`,
      occurrenceCount: t.observations_count,
    };
  },
};

export const providers: TaxonomyProvider[] = [gbif, catalogueOfLife, iNaturalist];
