import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { reviewStatusLabel, recommendationLabel } from "@/lib/labels";
import { formatShortDate } from "@/lib/format";

export default async function ReviewsPage() {
  const user = await requireUser(["REVIEWER"]);
  const reviews = await prisma.review.findMany({
    where: { reviewerId: user.id },
    include: { manuscript: { select: { code: true, title: true, type: true } } },
    orderBy: { invitedAt: "desc" },
  });
  const groups = [
    { title: "Invitaciones pendientes", items: reviews.filter((r) => r.status === "INVITED") },
    { title: "En curso", items: reviews.filter((r) => r.status === "ACCEPTED") },
    { title: "Completadas y cerradas", items: reviews.filter((r) => !["INVITED", "ACCEPTED"].includes(r.status)) },
  ];
  return (
    <div>
      <PanelTitle title="Mis revisiones" subtitle="Revisión por pares doble ciego. Gracias por contribuir a la calidad científica de la revista." />
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="mb-3 font-serif text-lg font-semibold">{g.title} <span className="text-sm font-normal text-ink-muted">({g.items.length})</span></h2>
            {g.items.length === 0 ? <p className="text-sm text-ink-muted">Ninguna.</p> : (
              <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
                {g.items.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-ink-muted">{r.manuscript.code} · ronda {r.round} · invitado {formatShortDate(r.invitedAt)}{r.dueAt && ["INVITED", "ACCEPTED"].includes(r.status) ? ` · plazo ${formatShortDate(r.dueAt)}` : ""}</p>
                      <Link href={`/panel/revisiones/${r.id}`} className="line-clamp-1 font-medium hover:text-forest-700">{r.manuscript.title}</Link>
                    </div>
                    <span className="flex gap-2"><span className="chip">{reviewStatusLabel[r.status]}</span>{r.recommendation && <span className="chip">{recommendationLabel[r.recommendation]}</span>}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
