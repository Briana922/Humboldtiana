import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { PolicyEditForm } from "@/components/panel/AdminForms";

export default async function PolicyEditPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser(["EDITOR_IN_CHIEF"]);
  const { slug } = await params;
  const p = await prisma.policy.findUnique({ where: { slug } });
  if (!p) notFound();
  return (
    <div>
      <p className="mb-2 text-sm"><Link className="link" href="/panel/politicas">← Políticas</Link></p>
      <PanelTitle title={p.title} actions={<Link href={`/politicas/${p.slug}`} className="btn-secondary btn-sm">Ver publicada</Link>} />
      <PolicyEditForm policy={{ slug: p.slug, title: p.title, summary: p.summary, body: p.body }} />
    </div>
  );
}
