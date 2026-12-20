import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelNav } from "@/components/panel/PanelNav";
import { roleLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Panel editorial", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  return (
    <div className="border-t border-line bg-paper-warm/40">
      <div className="container grid gap-8 py-8 lg:grid-cols-[230px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="mb-4 rounded-xl border border-line bg-white p-4">
            <p className="font-medium">{user.name}</p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
            <ul className="mt-2 flex flex-wrap gap-1">{user.roles.map((r) => <li key={r} className="chip">{roleLabel[r]}</li>)}</ul>
          </div>
          <PanelNav roles={user.roles} unread={unread} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
