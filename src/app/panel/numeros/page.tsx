import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { NewIssueForm, NewVolumeForm, IssueStatusButton, IssueCoverEditor } from "@/components/panel/IssueAdmin";
import { formatDate } from "@/lib/format";

const issueStatusLabel = { DRAFT: "Borrador", SCHEDULED: "Programado", PUBLISHED: "Publicado" } as const;

export default async function IssuesAdminPage() {
  await requireUser(["EDITOR_IN_CHIEF"]);
  const volumes = await prisma.volume.findMany({
    include: { issues: { include: { _count: { select: { articles: true } } }, orderBy: { number: "asc" } } },
    orderBy: { number: "desc" },
  });
  const last = volumes[0];
  return (
    <div className="space-y-8">
      <PanelTitle title="Volúmenes y números" subtitle="Cree volúmenes y números, personalice sus portadas y publíquelos cuando su tabla de contenidos esté completa." />
      <div className="grid gap-6 lg:grid-cols-2">
        <NewVolumeForm nextNumber={(last?.number ?? 0) + 1} nextYear={(last?.year ?? new Date().getFullYear()) + (last ? 1 : 0)} />
        {volumes.length > 0 && <NewIssueForm volumes={volumes.map((v) => ({ id: v.id, label: `Volumen ${v.number} (${v.year})`, nextIssue: (v.issues.at(-1)?.number ?? 0) + 1 }))} />}
      </div>
      {volumes.map((v) => (
        <section key={v.id}>
          <h2 className="mb-3 font-serif text-xl font-semibold">Volumen {v.number} · {v.year} {v.isDemo && <span className="chip ml-2 border-earth-200 bg-earth-100 text-earth-700">DEMO</span>}</h2>
          {v.issues.length === 0 ? <p className="text-sm text-ink-muted">Sin números.</p> : (
            <ul className="divide-y divide-line rounded-xl border border-line bg-white">
              {v.issues.map((i) => (
                <li key={i.id} className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">Número {i.number}{i.title ? ` — ${i.title}` : ""}</p>
                      <p className="text-xs text-ink-muted">{issueStatusLabel[i.status]}{i.publishedAt ? ` el ${formatDate(i.publishedAt)}` : ""} · {i._count.articles} artículos · DOI {i.doi ?? "—"}{i.doiIsExample ? " (ejemplo)" : ""}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {i.status === "PUBLISHED" && <Link href={`/numeros/${v.number}/${i.number}`} className="btn-ghost btn-sm">Ver</Link>}
                      <IssueStatusButton id={i.id} status={i.status} />
                    </div>
                  </div>
                  <div className="mt-2">
                    <IssueCoverEditor
                      issue={{
                        id: i.id,
                        volumeNumber: v.number,
                        number: i.number,
                        year: i.year,
                        title: i.title,
                        description: i.description,
                        coverImage: i.coverImage,
                        coverCaption: i.coverCaption,
                        isDemo: i.isDemo,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
