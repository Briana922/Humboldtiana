import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { articleCardInclude } from "@/lib/articles";
import { isDemoOrcid } from "@/lib/orcid";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ArticleCard } from "@/components/ArticleCard";
import { DemoBadge } from "@/components/DemoBadge";
import { OrcidIcon } from "@/components/OrcidIcon";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  return prisma.author.findUnique({
    where: { slug },
    include: { articles: { where: { article: { status: "PUBLISHED" } }, include: { article: { include: articleCardInclude } }, orderBy: { article: { publishedAt: "desc" } } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await load((await params).slug);
  return a ? { title: `${a.givenName} ${a.familyName}`, description: a.biography ?? undefined } : {};
}

export default async function AuthorPage({ params }: Props) {
  const a = await load((await params).slug);
  if (!a) notFound();
  const coauthors = new Map<string, { slug: string; name: string }>();
  for (const x of a.articles) for (const c of x.article.authors) if (c.authorId !== a.id) coauthors.set(c.authorId, { slug: c.author.slug, name: `${c.author.givenName} ${c.author.familyName}` });
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Person", name: `${a.givenName} ${a.familyName}`, givenName: a.givenName, familyName: a.familyName,
    affiliation: a.affiliation ? { "@type": "Organization", name: a.affiliation } : undefined,
    ...(a.orcid && !isDemoOrcid(a.orcid) ? { sameAs: `https://orcid.org/${a.orcid}` } : {}),
    url: `${site.url}/autores/${a.slug}`,
  };
  return (
    <div className="container py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumbs items={[{ href: "/", label: "Inicio" }, { href: "/autores", label: "Autores" }, { label: `${a.givenName} ${a.familyName}` }]} />
      <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
        <aside className="card h-fit p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 font-serif text-2xl text-forest-800">{a.givenName[0]}{a.familyName[0]}</div>
          <h1 className="mt-4 text-2xl font-semibold">{a.givenName} {a.familyName}</h1>
          {a.isDemo && <p className="mt-2"><DemoBadge label="Perfil DEMO ficticio" /></p>}
          <dl className="mt-5 space-y-3 text-sm">
            {a.affiliation && <div><dt className="eyebrow">Afiliación</dt><dd className="mt-1 text-ink-soft">{a.affiliation}</dd></div>}
            {a.country && <div><dt className="eyebrow">País</dt><dd className="mt-1 text-ink-soft">{a.country}</dd></div>}
            {a.orcid && (
              <div><dt className="eyebrow">ORCID</dt>
                <dd className="mt-1 flex items-center gap-2 font-mono text-xs">
                  <OrcidIcon className="h-4 w-4" />
                  {isDemoOrcid(a.orcid) ? <span>{a.orcid} <span className="demo-badge">no resoluble</span></span> : <a className="link" href={`https://orcid.org/${a.orcid}`} rel="noopener">https://orcid.org/{a.orcid}</a>}
                </dd>
              </div>
            )}
          </dl>
          {a.biography && <p className="mt-5 border-t border-line pt-5 text-sm leading-relaxed text-ink-soft">{a.biography}</p>}
          {coauthors.size > 0 && (
            <div className="mt-5 border-t border-line pt-5">
              <h2 className="eyebrow mb-2">Coautores en Humboldtiana</h2>
              <ul className="space-y-1 text-sm">{[...coauthors.values()].map((c) => <li key={c.slug}><a className="link" href={`/autores/${c.slug}`}>{c.name}</a></li>)}</ul>
            </div>
          )}
        </aside>
        <section>
          <h2 className="section-title">Publicaciones en Humboldtiana <span className="font-sans text-base font-normal text-ink-muted">({a.articles.length})</span></h2>
          <div className="mt-6 border-t border-line pt-6">{a.articles.map((x) => <ArticleCard key={x.articleId} article={x.article} />)}</div>
        </section>
      </div>
    </div>
  );
}
