"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FileStack, Send, ClipboardCheck, BarChart3, BookOpen, Users, ScrollText, Newspaper, Mail, LogOut, Award } from "lucide-react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/cn";

export function PanelNav({ roles, unread = 0 }: { roles: Role[]; unread?: number }) {
  const path = usePathname();
  const router = useRouter();
  const chief = roles.includes("EDITOR_IN_CHIEF");
  const editor = chief || roles.includes("EDITOR");
  const reviewer = chief || roles.includes("REVIEWER");
  const items = [
    { href: "/panel", label: "Resumen", icon: LayoutDashboard, show: true },
    { href: "/panel/manuscritos", label: editor ? "Manuscritos" : "Mis manuscritos", icon: FileStack, show: true },
    { href: "/envio#formulario", label: "Nuevo envío", icon: Send, show: true },
    { href: "/panel/revisiones", label: "Mis revisiones", icon: ClipboardCheck, show: reviewer },
    { href: "/panel/estadisticas", label: "Estadísticas", icon: BarChart3, show: editor },
    { href: "/panel/numeros", label: "Volúmenes y números", icon: BookOpen, show: chief },
    { href: "/panel/articulos", label: "Artículos", icon: Newspaper, show: chief },
    { href: "/panel/usuarios", label: "Usuarios y roles", icon: Users, show: chief },
    { href: "/panel/comite", label: "Comité y sistema", icon: Award, show: chief },
    { href: "/panel/politicas", label: "Políticas", icon: ScrollText, show: chief },
    { href: "/panel/mensajes", label: "Mensajes", icon: Mail, show: chief },
  ].filter((i) => i.show);
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };
  return (
    <nav aria-label="Panel" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/panel" ? path === "/panel" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className={cn("flex items-center justify-between gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm", active ? "bg-forest-700 text-paper" : "text-ink-soft hover:bg-white")}>
                <span className="inline-flex items-center gap-2.5"><Icon className="h-4 w-4" />{label}</span>
                {href === "/panel" && unread > 0 && (
                  <span className={cn("rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold", active ? "bg-gold-soft text-forest-900" : "bg-forest-700 text-white")}>{unread}</span>
                )}
              </Link>
            </li>
          );
        })}
        <li><button type="button" onClick={logout} className="flex w-full items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-white"><LogOut className="h-4 w-4" />Cerrar sesión</button></li>
      </ul>
    </nav>
  );
}
