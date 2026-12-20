import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SearchView } from "@/components/SearchView";

export const metadata: Metadata = { title: "Artículos", description: "Todos los artículos publicados en Humboldtiana, en acceso abierto." };

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <PageHeader eyebrow="Archivo" title="Artículos" lead="Todos los artículos publicados en HUMBOLDTIANA, en acceso abierto. Filtre por tipo de contribución o área temática, o use la búsqueda avanzada." />
      <SearchView raw={await searchParams} basePath="/articulos" advanced={false} />
    </>
  );
}
