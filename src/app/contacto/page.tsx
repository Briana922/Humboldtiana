import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contacto" };

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contacto" title="Escriba al equipo editorial" lead="Consultas sobre envíos, revisiones, políticas editoriales o colaboración con la revista." />
      <div className="container grid gap-12 py-12 lg:grid-cols-[1fr_360px]">
        <ContactForm />
        <aside className="space-y-4 text-sm">
          <div className="rounded-[3px] border border-line bg-white p-5">
            <p className="eyebrow">Correo editorial</p>
            <p className="mt-1 font-mono text-ink-soft">{site.contactEmail}</p>
            <p className="mt-2 text-xs text-ink-muted">Dirección de ejemplo: configure la dirección real en <code>src/lib/site.ts</code>.</p>
          </div>
          <div className="rounded-[3px] border border-line bg-white p-5">
            <p className="eyebrow">Seguimiento de manuscritos</p>
            <p className="mt-1 text-ink-soft">Si ya envió un manuscrito, consulte su estado desde el panel de autor con su identificador HUMB-AAAA-NNNN.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
