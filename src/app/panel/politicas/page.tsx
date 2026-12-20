import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { formatShortDate } from "@/lib/format";

export default async function PoliciesAdminPage() {
  await requireUser(["EDITOR_IN_CHIEF"]);
  const policies = await prisma.policy.findMany({ orderBy: { order: "asc" } });
  return (
    <div>
      <PanelTitle title="Políticas editoriales" subtitle="Edite el texto de las políticas publicadas en el sitio." />
      <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
        {policies.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0"><p className="font-medium">{p.title}</p><p className="line-clamp-1 text-xs text-ink-muted">{p.summary}</p></div>
            <span className="flex items-center gap-3 text-xs text-ink-muted">Actualizada {formatShortDate(p.updatedAt)}<Link href={`/panel/politicas/${p.slug}`} className="btn-secondary btn-sm">Editar</Link></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
