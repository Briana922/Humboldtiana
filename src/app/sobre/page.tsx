import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Sobre la revista" };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const policies = await prisma.policy.findMany({ orderBy: { order: "asc" }, select: { slug: true, title: true, summary: true } });
  return (
    <>
      <PageHeader eyebrow="Sobre la revista" title="Una revista para documentar la diversidad de la vida" lead={site.subtitle} />
      <div className="container grid gap-12 py-12 lg:grid-cols-[1fr_1fr]">
        <section className="max-w-prose space-y-4 font-serif text-[1.075rem] leading-relaxed text-ink-soft">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.12em] text-forest-700">Inspiración</h2>
          <p>Alexander von Humboldt entendió la naturaleza como un sistema de relaciones. Midió temperaturas, altitudes y presiones; dibujó perfiles de montañas con la distribución de las plantas; comparó continentes y conectó la vida con el clima y el territorio. Su obra combinó la observación minuciosa con una visión de conjunto.</p>
          <p>HUMBOLDTIANA toma esa tradición como punto de partida conceptual. No es una revista de historia de la ciencia ni de viajes, sino un espacio para la investigación contemporánea sobre biodiversidad que mantiene el mismo rigor descriptivo y la misma ambición integradora.</p>
          <h2 className="pt-4 font-sans text-sm font-semibold uppercase tracking-[0.12em] text-forest-700">Qué nos distingue</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Cada artículo enlaza sus taxones con un árbol taxonómico navegable.</li>
            <li>Las localidades, registros y expediciones se publican como datos georreferenciados en un mapa abierto.</li>
            <li>Metadatos estructurados (Dublin Core, Highwire Press, JSON-LD, OAI-PMH) para su recuperación en buscadores académicos.</li>
            <li>Acceso abierto inmediato, sin cargos para autores.</li>
          </ul>
          <h2 className="pt-4 font-sans text-sm font-semibold uppercase tracking-[0.12em] text-forest-700">Estado actual</h2>
          <p>La revista está en fase de preparación. No declara afiliaciones institucionales, indexaciones ni ISSN; esta información se publicará cuando exista. Todo el contenido visible en esta versión es de demostración.</p>
        </section>
        <section>
          <h2 className="section-title mb-5">Políticas editoriales</h2>
          <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
            {policies.map((p) => (
              <li key={p.slug}><Link href={`/politicas/${p.slug}`} className="block px-5 py-4 hover:bg-paper-warm">
                <span className="font-serif text-lg font-semibold">{p.title}</span>
                <span className="mt-1 block text-sm text-ink-muted">{p.summary}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
