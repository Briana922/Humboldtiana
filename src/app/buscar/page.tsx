import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SearchView } from "@/components/SearchView";

export const metadata: Metadata = { title: "Búsqueda avanzada" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <PageHeader eyebrow="Buscador científico" title="Búsqueda avanzada" lead="Busque por título, autor u ORCID, palabra clave, taxón (incluye todos los taxones subordinados), región, año o tipo de artículo." />
      <SearchView raw={await searchParams} basePath="/buscar" advanced />
    </>
  );
}
