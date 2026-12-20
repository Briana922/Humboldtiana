import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { ArticleEditForm, type EditableSection } from "@/components/panel/ArticleEditForm";
import { stripInline } from "@/lib/rich-text";
import { strList } from "@/lib/json";

export default async function ArticleEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  const [a, issues, allTaxa] = await Promise.all([
    prisma.article.findUnique({
      where: { id },
      include: {
        figures: { orderBy: { order: "asc" } },
        tables: { orderBy: { order: "asc" } },
        references: { orderBy: { order: "asc" } },
        taxa: true,
        localities: true,
      },
    }),
    prisma.issue.findMany({ include: { volume: true }, orderBy: [{ year: "desc" }, { number: "desc" }] }),
    prisma.taxon.findMany({ select: { id: true, scientificName: true, rank: true, commonName: true }, orderBy: { scientificName: "asc" } }),
  ]);
  if (!a) notFound();
  return (
    <div>
      <p className="mb-2 text-sm"><Link className="link" href="/panel/articulos">← Artículos</Link></p>
      <PanelTitle
        title={stripInline(a.title)}
        subtitle={a.isDemo ? "Artículo DEMO · Estudio editorial completo (7 pestañas)" : "Estudio editorial completo (7 pestañas)"}
        actions={
          <div className="flex flex-wrap gap-2">
            <a href={`/api/articles/${a.id}/pdf`} target="_blank" rel="noopener" className="btn-secondary btn-sm">PDF</a>
            <a href={`/api/articles/${a.id}/jats`} target="_blank" rel="noopener" className="btn-secondary btn-sm">JATS XML</a>
            <Link href={`/articulos/${a.slug}`} className="btn-secondary btn-sm">Ver artículo</Link>
          </div>
        }
      />
      <ArticleEditForm
        article={{
          id: a.id,
          title: a.title,
          titleEn: a.titleEn,
          abstract: a.abstract,
          abstractEn: a.abstractEn,
          keywords: strList(a.keywords),
          keywordsEn: strList(a.keywordsEn),
          regions: strList(a.regions),
          disciplines: strList(a.disciplines),
          status: a.status,
          issueId: a.issueId,
          firstPage: a.firstPage,
          lastPage: a.lastPage,
          doi: a.doi,
          doiIsExample: a.doiIsExample,
          funding: a.funding,
          conflicts: a.conflicts,
          contributions: a.contributions,
          dataAvailability: a.dataAvailability,
          acknowledgements: a.acknowledgements,
          body: Array.isArray(a.body) ? (a.body as EditableSection[]) : [],
          figures: a.figures.map((f) => ({
            label: f.label,
            caption: f.caption,
            imageUrl: f.imageUrl,
            altText: f.altText ?? "",
            credit: f.credit ?? "",
          })),
          tables: a.tables.map((t) => ({
            label: t.label,
            caption: t.caption,
            columns: Array.isArray(t.columns) ? (t.columns as string[]) : [],
            rows: Array.isArray(t.rows) ? (t.rows as string[][]) : [],
            notes: t.notes ?? "",
          })),
          references: a.references.map((r) => ({
            text: r.text,
            doi: r.doi ?? "",
            url: r.url ?? "",
          })),
          taxa: a.taxa.map((t) => ({ taxonId: t.taxonId, role: t.role })),
          localities: a.localities.map((l) => ({
            name: l.name,
            kind: l.kind,
            country: l.country,
            region: l.region ?? "",
            latitude: l.latitude,
            longitude: l.longitude,
            elevationM: l.elevationM,
            description: l.description ?? "",
          })),
        }}
        issues={issues.map((i) => ({ id: i.id, label: `Vol. ${i.volume.number}, núm. ${i.number} (${i.year})` }))}
        allTaxa={allTaxa}
      />
    </div>
  );
}
