import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { DemoBadge } from "@/components/DemoBadge";
import { IssueCover } from "@/components/IssueCover";

export const metadata: Metadata = { title: "Números de la revista" };
export const dynamic = "force-dynamic";

export default async function IssuesPage() {
  const volumes = await prisma.volume.findMany({
    orderBy: { number: "desc" },
    include: { issues: { where: { status: "PUBLISHED" }, orderBy: { number: "desc" }, include: { _count: { select: { articles: { where: { status: "PUBLISHED" } } } } } } },
  });
  return (
    <>
      <PageHeader eyebrow="Archivo" title="Números de la revista" lead="Todos los volúmenes y números publicados, con su tabla de contenidos y descarga completa en PDF." />
      <div className="container py-12">
        {volumes.filter((v) => v.issues.length).map((v) => (
          <section key={v.id} className="mb-14" aria-labelledby={`vol-${v.number}`}>
            <h2 id={`vol-${v.number}`} className="mb-6 flex items-baseline gap-3 border-b border-line pb-3">
              <span className="section-title">Volumen {v.number}</span><span className="font-mono text-sm text-ink-muted">{v.year}</span>{v.isDemo && <DemoBadge />}
            </h2>
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {v.issues.map((i) => (
                <li key={i.id}>
                  <Link href={`/numeros/${v.number}/${i.number}`} className="group block">
                    <div className="transition-transform duration-300 group-hover:-translate-y-1">
                      <IssueCover
                        coverImage={i.coverImage}
                        volume={v.number}
                        number={i.number}
                        year={i.year}
                        title={i.title}
                        isDemo={i.isDemo}
                        compact
                      />
                    </div>
                    <p className="mt-3 font-serif text-lg font-semibold group-hover:text-forest-700">Volumen {v.number} — Número {i.number} — {i.year}</p>
                    {i.title && <p className="font-serif italic text-ink-muted">{i.title}</p>}
                    <p className="mt-1 text-xs text-ink-muted">{formatDate(i.publishedAt)} · {i._count.articles} artículos</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
