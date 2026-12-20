"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "@/lib/client-api";
import { formatShortDate } from "@/lib/format";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
};

export function NotificationsWidget({ initial }: { initial: NotificationItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState(false);

  const unreadCount = items.filter((i) => !i.read).length;

  const markAll = async () => {
    setBusy(true);
    try {
      await api("/api/notifications", { method: "PATCH", json: { all: true } });
      setItems((prev) => prev.map((x) => ({ ...x, read: true })));
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const markOne = async (id: string) => {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, read: true } : x)));
    await api("/api/notifications", { method: "PATCH", json: { id } }).catch(() => {});
  };

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="notifs-h" className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-paper-warm/70 px-5 py-3">
        <h2 id="notifs-h" className="inline-flex items-center gap-2 font-serif text-base font-semibold text-ink">
          <Bell className="h-4 w-4 text-forest-700" />
          Notificaciones editoriales
          {unreadCount > 0 && (
            <span className="rounded-full bg-forest-700 px-2 py-0.5 font-sans text-[11px] font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </h2>
        {unreadCount > 0 && (
          <button type="button" onClick={markAll} disabled={busy} className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline">
            <CheckCheck className="h-3.5 w-3.5" />Marcar todo leído
          </button>
        )}
      </div>
      <ul className="divide-y divide-line">
        {items.map((n) => (
          <li key={n.id} className={`flex items-start justify-between gap-3 px-5 py-3 text-sm ${n.read ? "bg-white text-ink-muted" : "bg-forest-50/40 text-ink"}`}>
            <div className="min-w-0">
              <p className="font-medium">
                {!n.read && <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-forest-700 align-middle" />}
                {n.href ? (
                  <Link href={n.href} onClick={() => markOne(n.id)} className="hover:text-forest-700 hover:underline">
                    {n.title}
                  </Link>
                ) : (
                  n.title
                )}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">{n.body}</p>
            </div>
            <span className="shrink-0 font-mono text-[11px] text-ink-faint">{formatShortDate(n.createdAt)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
