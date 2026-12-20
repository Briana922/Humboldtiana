import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { articleCardInclude } from "@/lib/articles";
import { articleTypeLabel } from "@/lib/labels";
import { formatDate, pages } from "@/lib/format";
import { inline } from "@/lib/rich-text";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AuthorList } from "@/components/ArticleCard";
import { DemoBadge } from "@/components/DemoBadge";
import { DoiLink } from "@/components/DoiLink";
import { IssueCover } from "@/components/IssueCover";

type Props = { params: Promise<{ volumen: string; numero: string }> };

async function load({ volumen, numero }: { volumen: string; numero: string }) {
  return prisma.issue.findFirst({
    where: { status: "PUBLISHED", number: Number(numero) || -1, volume: { number: Number(volumen) || -1 } },
    include: { volume: true, articles: { where: { status: "PUBLISHED" }, include: articleCardInclude, orderBy: { orderInIssue: "asc" } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = await load(await params);
  return i ? { title: `Vol. ${i.volume.number}, Núm. ${i.number} (${i.year})`, description: i.description ?? undefined } : {};
}

export default async function IssuePage({ params }: Props) {
  const issue = await load(await params);
  if (!issue) notFound();
  const sections = Array.from(new Set(issue.articles.map((a) => a.type)));
  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ href: "/", label: "Inicio" }, { href: "/numeros", label: "Números" }, { label: `Volumen ${issue.volume.number} — Número ${issue.number}` }]} />
      <div className="grid gap-10 md:grid-cols-[260px_1fr] lg:gap-16">
        <aside>
          <IssueCover
            coverImage={issue.coverImage}
            volume={issue.volume.number}
            number={issue.number}
            year={issue.year}
            title={issue.title}
            isDemo={issue.isDemo}
            priority
          />
          {issue.coverCaption && <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">{issue.coverCaption}</p>}
          <a href={`/api/issues/${issue.id}/pdf`} className="btn-primary mt-4 w-full"><Download className="h-4 w-4" />Número completo (PDF)</a>
        </aside>
        <div>
          <p className="eyebrow mb-2">Tabla de contenidos {issue.isDemo && <DemoBadge />}</p>
          <h1 className="text-3xl font-semibold md:text-4xl">Volumen {issue.volume.number} — Número {issue.number} — {issue.year}</h1>
          {issue.title && <p className="mt-2 font-serif text-xl italic text-forest-700">{issue.title}</p>}
          <p className="mt-2 text-sm text-ink-muted">Publicado el {formatDate(issue.publishedAt)}</p>
          {issue.doi && <p className="mt-1"><DoiLink doi={issue.doi} isExample={issue.doiIsExample} /></p>}
          {issue.description && <p className="mt-4 max-w-3xl text-ink-soft">{issue.description}</p>}

          {sections.map((type) => (
            <section key={type} className="mt-10">
              <h2 className="mb-1 border-b border-ink pb-2 font-sans text-[13px] font-semibold uppercase tracking-[0.06em] text-ink">{articleTypeLabel[type]}</h2>
              <ol className="divide-y divide-line">
                {issue.articles.filter((a) => a.type === type).map((a) => (
                  <li key={a.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto]">
                    <div>
                      <Link href={`/articulos/${a.slug}`} className="font-serif text-lg leading-snug hover:text-forest-700">{inline(a.title)}</Link>
                      <p className="mt-1 text-sm text-ink-muted"><AuthorList authors={a.authors} /></p>
                      {a.doi && <p className="mt-1"><DoiLink doi={a.doi} isExample={a.doiIsExample} /></p>}
                    </div>
                    <div className="flex items-start gap-2 sm:flex-col sm:items-end">
                      <span className="font-mono text-xs text-ink-muted">pp. {pages(a.firstPage, a.lastPage)}</span>
                      <a href={`/api/articles/${a.id}/pdf`} target="_blank" rel="noopener" className="btn-secondary btn-sm"><FileText className="h-3.5 w-3.5" />PDF</a>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
