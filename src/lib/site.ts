export const site = {
  name: "HUMBOLDTIANA",
  shortName: "Humboldtiana",
  subtitle: "Revista Internacional de Biodiversidad, Historia Natural y Ciencias de la Vida",
  tagline: "Documentando la diversidad de la vida, explorando sus patrones y comprendiendo sus conexiones.",
  abbreviation: "Humboldtiana",
  /** URL pública. Se lee en tiempo de ejecución (SITE_URL), así que no hace falta conocerla al compilar. */
  url: (
    process.env.SITE_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  language: "es",
  /** ISSN pendiente de asignación: no se muestra ningún número hasta que exista. */
  issn: null as string | null,
  eissn: null as string | null,
  publisher: "HUMBOLDTIANA (editor por definir)",
  contactEmail: "editorial@humboldtiana.example",
  license: {
    id: "CC-BY-4.0",
    name: "Creative Commons Atribución 4.0 Internacional (CC BY 4.0)",
    url: "https://creativecommons.org/licenses/by/4.0/",
  },
  doi: {
    prefix: process.env.DOI_PREFIX ?? "10.XXXX",
    isExample: (process.env.DOI_IS_EXAMPLE ?? "true") !== "false",
  },
};

export const mainNav = [
  { href: "/", label: "Inicio" },
  { href: "/revista", label: "Revista" },
  { href: "/articulos", label: "Artículos" },
  { href: "/numeros", label: "Números" },
  { href: "/autores", label: "Autores" },
  { href: "/envio", label: "Envío de manuscritos" },
  { href: "/sobre", label: "Sobre la revista" },
  { href: "/editorial", label: "Editorial" },
  { href: "/contacto", label: "Contacto" },
] as const;

export const exploreNav = [
  { href: "/biodiversidad", label: "Explorar biodiversidad" },
  { href: "/mapa", label: "Mapa de exploración" },
  { href: "/buscar", label: "Búsqueda avanzada" },
  { href: "/politicas", label: "Políticas editoriales" },
] as const;
