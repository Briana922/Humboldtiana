import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { normalizeForSearch } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { DemoBadge } from "@/components/DemoBadge";

export const metadata: Metadata = { title: "Autores" };
export const dynamic = "force-dynamic";

export default async function AuthorsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const allAuthors = await prisma.author.findMany({
    where: { articles: { some: { article: { status: "PUBLISHED" } } } },
    include: { _count: { select: { articles: true } } },
    orderBy: [{ familyName: "asc" }, { givenName: "asc" }],
  });
  const norm = q?.trim() ? normalizeForSearch(q) : null;
  const authors = norm
    ? allAuthors.filter((a) => normalizeForSearch(`${a.givenName} ${a.familyName} ${a.affiliation ?? ""}`).includes(norm))
    : allAuthors;
  const groups = authors.reduce<Record<string, typeof authors>>((acc, a) => {
    const k = a.familyName[0]?.toUpperCase() ?? "#";
    (acc[k] ??= []).push(a);
    return acc;
  }, {});
  return (
    <>
      <PageHeader eyebrow="Comunidad" title="Autores" lead="Investigadoras e investigadores que han publicado en HUMBOLDTIANA. Cada perfil reúne sus publicaciones en la revista.">
        <form className="mt-6 flex max-w-md gap-2" role="search">
          <input name="q" defaultValue={q} className="input" placeholder="Nombre o afiliación" aria-label="Buscar autores" />
          <button className="btn-primary">Buscar</button>
        </form>
      </PageHeader>
      <div className="container py-10">
        <nav aria-label="Índice alfabético" className="mb-8 flex flex-wrap gap-1">
          {Object.keys(groups).map((k) => <a key={k} href={`#letra-${k}`} className="btn-ghost btn-sm font-mono">{k}</a>)}
        </nav>
        {Object.entries(groups).map(([k, list]) => (
          <section key={k} id={`letra-${k}`} className="mb-10 scroll-mt-28">
            <h2 className="mb-4 border-b border-line pb-2 font-serif text-2xl text-forest-700">{k}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((a) => (
                <li key={a.id}>
                  <Link href={`/autores/${a.slug}`} className="card block h-full p-5 hover:border-forest-300">
                    <p className="font-serif text-lg font-semibold">{a.familyName}, {a.givenName} {a.isDemo && <DemoBadge />}</p>
                    <p className="mt-1 text-sm text-ink-muted">{a.affiliation}</p>
                    <p className="mt-3 text-xs text-ink-faint">{a.country} · {a._count.articles} {a._count.articles === 1 ? "artículo" : "artículos"}</p>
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
