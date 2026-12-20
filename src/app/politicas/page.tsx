import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Políticas editoriales" };
export const dynamic = "force-dynamic";

export default async function PoliciesPage() {
  const policies = await prisma.policy.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader eyebrow="Gobernanza" title="Políticas editoriales" lead="Principios que rigen la publicación, la evaluación y la preservación de los artículos de HUMBOLDTIANA." />
      <div className="container py-12">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {policies.map((p, i) => (
            <li key={p.slug}>
              <Link href={`/politicas/${p.slug}`} className="card flex h-full flex-col p-6 hover:border-forest-300">
                <span className="font-mono text-xs text-forest-700">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-2 font-serif text-xl font-semibold">{p.title}</span>
                <span className="mt-2 text-sm text-ink-muted">{p.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
