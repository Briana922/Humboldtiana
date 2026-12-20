import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { MarkdownLite } from "@/lib/rich-text";
import { formatDate } from "@/lib/format";
import { Breadcrumbs } from "@/components/Breadcrumbs";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await prisma.policy.findUnique({ where: { slug: (await params).slug } });
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const [policy, all] = await Promise.all([prisma.policy.findUnique({ where: { slug } }), prisma.policy.findMany({ orderBy: { order: "asc" }, select: { slug: true, title: true } })]);
  if (!policy) notFound();
  return (
    <div className="container py-10">
      <Breadcrumbs items={[{ href: "/", label: "Inicio" }, { href: "/politicas", label: "Políticas" }, { label: policy.title }]} />
      <div className="grid gap-12 lg:grid-cols-[1fr_260px]">
        <article>
          <p className="eyebrow mb-2">Política editorial</p>
          <h1 className="text-3xl font-semibold md:text-4xl">{policy.title}</h1>
          <p className="mt-3 max-w-prose text-lg text-ink-muted">{policy.summary}</p>
          <div className="prose prose-stone mt-8 max-w-prose prose-headings:font-serif prose-h2:text-2xl prose-a:text-forest-700">
            <MarkdownLite source={policy.body} />
          </div>
          <p className="mt-10 text-xs text-ink-faint">Última actualización: {formatDate(policy.updatedAt)}</p>
        </article>
        <nav aria-label="Otras políticas" className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="eyebrow mb-3">Todas las políticas</h2>
          <ul className="space-y-1 border-l border-line text-sm">
            {all.map((p) => (
              <li key={p.slug}><Link href={`/politicas/${p.slug}`} aria-current={p.slug === slug ? "page" : undefined} className={`-ml-px block border-l-2 py-1 pl-3 ${p.slug === slug ? "border-forest-700 font-medium text-forest-800" : "border-transparent text-ink-muted hover:text-forest-700"}`}>{p.title}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
