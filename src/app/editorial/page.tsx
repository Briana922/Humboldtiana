import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { DemoBadge } from "@/components/DemoBadge";
import Link from "next/link";

export const metadata: Metadata = { title: "Equipo editorial" };
export const dynamic = "force-dynamic";

export default async function EditorialPage() {
  const board = await prisma.editorialBoardMember.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader eyebrow="Editorial" title="Equipo editorial" lead="La composición definitiva del equipo editorial y del comité científico se anunciará cuando se formalice. Los nombres que aparecen a continuación son DEMO y no corresponden a personas reales." />
      <div className="container py-12">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {board.map((m) => (
            <li key={m.id} className="card p-6">
              <p className="eyebrow">{m.position}</p>
              <p className={`mt-2 font-serif text-xl font-semibold ${m.name === "Puesto vacante" ? "text-ink-faint" : ""}`}>{m.name}</p>
              {m.affiliation && <p className="mt-1 text-sm text-ink-muted">{m.affiliation}</p>}
              {m.isDemo && <p className="mt-3"><DemoBadge /></p>}
            </li>
          ))}
        </ul>
        <section className="mt-14 grid gap-8 rounded-[3px] border border-line bg-white p-6 md:grid-cols-2 md:p-8">
          <div>
            <h2 className="section-title">Roles en el proceso editorial</h2>
            <p className="mt-3 text-sm text-ink-muted">El panel editorial organiza el trabajo en cuatro roles con permisos diferenciados.</p>
          </div>
          <dl className="space-y-4 text-sm">
            {[["Autor", "Envía manuscritos, sigue su estado, responde a las revisiones y sube versiones corregidas."], ["Revisor", "Acepta o declina invitaciones, accede al manuscrito anónimo y envía su informe con una recomendación."], ["Editor", "Evalúa manuscritos, asigna revisores, cambia estados y comunica decisiones."], ["Editor en jefe", "Administra usuarios, volúmenes, números, políticas y la publicación de artículos."]].map(([r, d]) => (
              <div key={r}><dt className="font-semibold text-ink">{r}</dt><dd className="text-ink-muted">{d}</dd></div>
            ))}
          </dl>
        </section>
        <p className="mt-8 text-sm text-ink-muted">¿Le interesa formar parte del comité de revisores? <Link href="/contacto" className="link">Escríbanos</Link>.</p>
      </div>
    </>
  );
}
