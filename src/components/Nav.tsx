"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X, Search, ArrowRight } from "lucide-react";
import { mainNav } from "@/lib/site";
import { dict, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { LanguageSwitcher } from "./LanguageSwitcher";

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

export function DesktopNav({ locale = "es" }: { locale?: Locale }) {
  const path = usePathname();
  const labels = dict[locale].nav;
  return (
    <nav aria-label={locale === "en" ? "Main navigation" : "Navegación principal"}>
      <ul className="-mx-3 flex items-center">
        {mainNav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(path, item.href) ? "page" : undefined}
              className={cn(
                "relative block px-3 py-3 text-[14px] font-medium text-ink-soft transition-colors hover:text-forest-700",
                isActive(path, item.href) && "text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-forest-700",
              )}
            >
              {labels[item.href] ?? item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const groupsByLocale = {
  es: [
    { title: "La revista", items: [["/", "Inicio"], ["/revista", "Revista"], ["/sobre", "Sobre la revista"], ["/editorial", "Equipo editorial"], ["/politicas", "Políticas editoriales"]] },
    { title: "Leer", items: [["/articulos", "Artículos"], ["/numeros", "Números"], ["/autores", "Autores"]] },
    { title: "Explorar", items: [["/biodiversidad", "Explorar biodiversidad"], ["/mapa", "Mapa de exploración"], ["/buscar", "Búsqueda avanzada"]] },
    { title: "Publicar", items: [["/envio", "Envío de manuscritos"], ["/contacto", "Contacto"]] },
  ],
  en: [
    { title: "Journal", items: [["/", "Home"], ["/revista", "Scope"], ["/sobre", "About"], ["/editorial", "Editorial board"], ["/politicas", "Editorial policies"]] },
    { title: "Read", items: [["/articulos", "Articles"], ["/numeros", "Issues"], ["/autores", "Authors"]] },
    { title: "Explore", items: [["/biodiversidad", "Explore biodiversity"], ["/mapa", "Exploration map"], ["/buscar", "Advanced search"]] },
    { title: "Publish", items: [["/envio", "Submit manuscript"], ["/contacto", "Contact"]] },
  ],
} as const;

export function MobileNav({ signedIn, userName, locale = "es" }: { signedIn: boolean; userName?: string; locale?: Locale }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const path = usePathname();
  const router = useRouter();
  const groups = groupsByLocale[locale];
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="shrink-0 lg:hidden">
      <div className="flex items-center gap-1">
        <LanguageSwitcher locale={locale} compact />
        <Link href="/buscar" className="btn-ghost p-2" aria-label="Buscar"><Search className="h-5 w-5" /></Link>
        <button type="button" className="btn-ghost p-2" aria-expanded={open} aria-controls="mobile-menu" aria-label="Abrir menú" onClick={() => setOpen(true)}>
          <Menu className="h-6 w-6" />
        </button>
      </div>
      {open && typeof document !== "undefined" && createPortal(
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menú" className="fixed inset-0 z-50 flex flex-col bg-paper">
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <span className="font-serif text-lg font-semibold tracking-[0.14em] text-forest-800">HUMBOLDTIANA</span>
            <button type="button" className="btn-ghost p-2" aria-label="Cerrar menú" onClick={() => setOpen(false)}><X className="h-6 w-6" /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pb-10 pt-5">
            <form onSubmit={(e) => { e.preventDefault(); router.push(`/buscar?q=${encodeURIComponent(q)}`); }} className="relative mb-6" role="search">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className="input h-12 pl-10 text-base" placeholder={dict[locale].top.searchPlaceholder} aria-label="Buscar" />
            </form>
            {groups.map((g) => (
              <section key={g.title} className="mb-6">
                <h2 className="eyebrow mb-2">{g.title}</h2>
                <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
                  {g.items.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} className={cn("flex items-center justify-between px-4 py-3.5 text-[15px]", isActive(path, href) ? "font-medium text-forest-800" : "text-ink-soft")}>
                        {label}<ArrowRight className="h-4 w-4 text-ink-faint" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <Link href={signedIn ? "/panel" : "/ingresar"} className="btn-primary h-12 w-full text-base">
              {signedIn ? `${dict[locale].top.panel}${userName ? ` · ${userName.split(" ")[0]}` : ""}` : dict[locale].top.signIn}
            </Link>
          </div>
        </div>
      , document.body)}
    </div>
  );
}
