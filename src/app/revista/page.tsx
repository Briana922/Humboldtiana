import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { articleTypeLabel, disciplineLabel } from "@/lib/labels";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Revista: alcance y secciones" };
export const dynamic = "force-dynamic";

const typeDescriptions: Record<string, string> = {
  ORIGINAL_ARTICLE: "Investigación completa y original, con métodos reproducibles y discusión.",
  SCIENTIFIC_NOTE: "Hallazgos puntuales relevantes con documentación rigurosa.",
  REVIEW: "Síntesis críticas del estado del conocimiento sobre un tema.",
  SHORT_COMMUNICATION: "Resultados concisos de interés inmediato.",
  BIODIVERSITY_INVENTORY: "Listas de especies con esfuerzo de muestreo explícito y datos reutilizables.",
  NEW_RECORD: "Ampliaciones de distribución documentadas con material de referencia.",
  TAXONOMIC_NOTE: "Actos nomenclaturales, sinonimias, tipificaciones y comentarios taxonómicos.",
  SPECIES_DESCRIPTION: "Descripción de taxones nuevos conforme a los códigos de nomenclatura.",
  NATURAL_HISTORY: "Observaciones de campo detalladas sobre comportamiento, ecología o fenología.",
  PERSPECTIVE: "Ensayos argumentados sobre temas emergentes o controvertidos.",
};

export default async function JournalPage() {
  const counts = await prisma.article.groupBy({ by: ["type"], where: { status: "PUBLISHED" }, _count: true });
  const n = (t: string) => counts.find((c) => c.type === t)?._count ?? 0;
  return (
    <>
      <PageHeader eyebrow="La revista" title="Alcance, enfoque y secciones" lead="HUMBOLDTIANA publica investigación original sobre la diversidad de la vida: su descripción, sus patrones y sus conexiones con el ambiente, la geografía y la historia." />
      <div className="container grid gap-12 py-12 lg:grid-cols-[1fr_320px]">
        <div className="space-y-12">
          <section>
            <h2 className="section-title">Enfoque</h2>
            <div className="mt-4 max-w-prose space-y-4 font-serif text-[1.075rem] leading-relaxed text-ink-soft">
              <p>La revista se inspira en la tradición de exploración científica de Alexander von Humboldt: la observación rigurosa de la naturaleza, la medición, la comparación y la búsqueda de conexiones entre organismos, ambiente, geografía y territorio.</p>
              <p>Concede especial importancia a las investigaciones sobre regiones tropicales, los Andes, la Amazonía, el Neotrópico y otras regiones biológicamente diversas, y promueve la publicación de datos de biodiversidad reutilizables junto a cada artículo.</p>
            </div>
          </section>
          <section>
            <h2 className="section-title">Áreas temáticas</h2>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(disciplineLabel).map(([k, v]) => (
                <li key={k}><Link href={`/buscar?discipline=${k}`} className="block rounded-md border border-line bg-white px-4 py-2.5 text-sm hover:border-forest-300 hover:text-forest-800">{v}</Link></li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="section-title">Tipos de contribución</h2>
            <dl className="mt-5 divide-y divide-line rounded-[3px] border border-line bg-white">
              {Object.entries(typeDescriptions).map(([k, d]) => (
                <div key={k} className="grid gap-1 px-5 py-4 sm:grid-cols-[240px_1fr_auto] sm:gap-6">
                  <dt className="font-serif text-lg font-semibold">{articleTypeLabel[k as keyof typeof articleTypeLabel]}</dt>
                  <dd className="text-sm text-ink-muted">{d}</dd>
                  <dd><Link href={`/articulos?type=${k}`} className="text-xs text-forest-700 hover:underline">{n(k)} publicados →</Link></dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          {[["Periodicidad", "Semestral, con publicación continua de artículos aceptados."], ["Idiomas", "Español, portugués e inglés; resúmenes en español e inglés."], ["Modelo", "Acceso abierto diamante: sin cargos para autores ni lectores."], ["Licencia", "CC BY 4.0"], ["Revisión", "Por pares, doble ciego."], ["ISSN", "En trámite (no asignado)."]].map(([k, v]) => (
            <div key={k} className="rounded-[3px] border border-line bg-white p-4"><p className="eyebrow">{k}</p><p className="mt-1 text-sm text-ink-soft">{v}</p></div>
          ))}
          <Link href="/envio" className="btn-primary w-full">Enviar un manuscrito</Link>
        </aside>
      </div>
    </>
  );
}
