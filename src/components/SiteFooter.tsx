import Link from "next/link";
import { LogoMark } from "./Logo";
import { site } from "@/lib/site";
import { getLocale } from "@/lib/i18n-server";
import { dict } from "@/lib/i18n";

const colsByLocale = {
  es: [
    { title: "Revista", links: [["/revista", "Alcance y secciones"], ["/numeros", "Números"], ["/articulos", "Artículos"], ["/autores", "Autores"], ["/editorial", "Equipo editorial"]] },
    { title: "Explorar", links: [["/biodiversidad", "Explorar biodiversidad"], ["/mapa", "Mapa de exploración"], ["/buscar", "Búsqueda avanzada"], ["/api/biodiversidad/dwc", "Darwin Core (GBIF)"], ["/api/oai?verb=Identify", "OAI-PMH"]] },
    { title: "Autores", links: [["/envio", "Envío de manuscritos"], ["/politicas/revision-por-pares", "Revisión por pares"], ["/politicas/etica-de-publicacion", "Ética de publicación"], ["/panel", "Panel editorial"]] },
    { title: "Políticas", links: [["/politicas/acceso-abierto", "Acceso abierto"], ["/politicas/licencias", "Licencias"], ["/politicas/politica-de-datos", "Política de datos"], ["/politicas", "Todas las políticas"]] },
  ],
  en: [
    { title: "Journal", links: [["/revista", "Scope & sections"], ["/numeros", "Issues"], ["/articulos", "Articles"], ["/autores", "Authors"], ["/editorial", "Editorial board"]] },
    { title: "Explore", links: [["/biodiversidad", "Explore biodiversity"], ["/mapa", "Exploration map"], ["/buscar", "Advanced search"], ["/api/biodiversidad/dwc", "Darwin Core (GBIF)"], ["/api/oai?verb=Identify", "OAI-PMH"]] },
    { title: "Authors", links: [["/envio", "Submit manuscript"], ["/politicas/revision-por-pares", "Peer review"], ["/politicas/etica-de-publicacion", "Publication ethics"], ["/panel", "Editorial dashboard"]] },
    { title: "Policies", links: [["/politicas/acceso-abierto", "Open access"], ["/politicas/licencias", "Licensing"], ["/politicas/politica-de-datos", "Data policy"], ["/politicas", "All policies"]] },
  ],
} as const;

export async function SiteFooter() {
  const locale = await getLocale();
  const t = dict[locale];
  const cols = colsByLocale[locale];

  return (
    <footer className="hero-bg relative mt-20 border-t-4 border-gold text-white/75">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark className="h-11 w-11" />
            <span className="font-serif text-xl font-semibold tracking-[0.14em] text-white">HUMBOLDTIANA</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">{t.hero.subtitle}.</p>
          <p className="mt-4 font-serif text-sm italic text-white/60">«{t.hero.tagline}»</p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-3 font-sans text-[13px] font-semibold text-white">{c.title}</h2>
            <ul className="space-y-2 text-sm">
              {c.links.map(([href, label]) => <li key={href}><Link href={href} className="hover:text-white hover:underline">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-6 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
          <p>
            {t.footer.licensePrefix}{" "}
            <a className="underline hover:text-white" href={site.license.url} rel="license noopener">{site.license.name}</a>
            {t.footer.licenseSuffix}
          </p>
          <p>
            {t.footer.statusNote}{" "}
            <span className="text-[#f0b8aa]">{t.footer.demoNote}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
