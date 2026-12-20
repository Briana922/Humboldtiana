import Link from "next/link";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { BoardAdmin } from "@/components/panel/BoardAdmin";
import { site } from "@/lib/site";
import { mailConfigStatus } from "@/lib/mailer";

export default async function BoardPanelPage() {
  await requireUser(["EDITOR_IN_CHIEF"]);
  const [members, demoArticles, demoUsers] = await Promise.all([
    prisma.editorialBoardMember.findMany({ orderBy: { order: "asc" } }),
    prisma.article.count({ where: { isDemo: true } }),
    prisma.user.count({ where: { isDemo: true, active: true } }),
  ]);

  const mail = mailConfigStatus();
  const checks = [
    { label: "ISSN / e-ISSN asignado", ok: Boolean(site.issn || site.eissn), detail: site.eissn || site.issn || "Pendiente en src/lib/site.ts" },
    { label: "Prefijo DOI real (Crossref/DataCite)", ok: !site.doi.isExample, detail: `${site.doi.prefix} (${site.doi.isExample ? "ejemplo" : "producción"})` },
    { label: "Servidor de correo (SMTP / Resend)", ok: mail.configured, detail: mail.configured ? `${mail.provider} (${mail.host})` : mail.provider },
    { label: "URL pública configurada", ok: !site.url.includes("localhost"), detail: site.url },
    { label: "Datos DEMO retirados", ok: demoArticles === 0 && demoUsers === 0, detail: `${demoArticles} artículos DEMO · ${demoUsers} cuentas DEMO activas` },
  ];

  return (
    <div className="space-y-8">
      <PanelTitle
        title="Comité editorial y lanzamiento"
        subtitle="Administre los miembros del equipo editorial y verifique la lista de preparación antes de publicar en internet."
        actions={<Link href="/editorial" className="btn-secondary btn-sm">Ver página pública</Link>}
      />

      <section className="card p-5" aria-labelledby="checklist-h">
        <h2 id="checklist-h" className="font-serif text-lg font-semibold">Estado de preparación para producción</h2>
        <ul className="mt-3 divide-y divide-line text-sm">
          {checks.map((c) => (
            <li key={c.label} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span className="inline-flex items-center gap-2 font-medium">
                {c.ok ? <CheckCircle2 className="h-4 w-4 text-forest-700" /> : <AlertCircle className="h-4 w-4 text-gold" />}
                {c.label}
              </span>
              <span className="font-mono text-xs text-ink-muted">{c.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <BoardAdmin initial={members} />
    </div>
  );
}
