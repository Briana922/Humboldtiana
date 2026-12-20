import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { MessageHandledToggle } from "@/components/panel/AdminForms";
import { formatDate } from "@/lib/format";

export default async function MessagesPage() {
  await requireUser(["EDITOR_IN_CHIEF"]);
  const messages = await prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }] });
  return (
    <div>
      <PanelTitle title="Mensajes de contacto" subtitle={`${messages.filter((m) => !m.handled).length} pendientes`} />
      {messages.length === 0 ? <p className="rounded-[3px] border border-dashed border-line-strong bg-white p-8 text-center text-sm text-ink-muted">No hay mensajes.</p> : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={`card p-4 text-sm ${m.handled ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><p className="font-semibold">{m.subject}</p><p className="text-xs text-ink-muted">{m.name} · <a className="link" href={`mailto:${m.email}`}>{m.email}</a> · {formatDate(m.createdAt)}</p></div>
                <MessageHandledToggle id={m.id} handled={m.handled} />
              </div>
              <p className="mt-2 whitespace-pre-line text-ink-soft">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
