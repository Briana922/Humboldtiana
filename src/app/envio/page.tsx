import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { SubmissionForm } from "@/components/forms/SubmissionForm";
import { AUTHOR_TIMELINE } from "@/lib/workflow";

export const metadata: Metadata = { title: "Envío de manuscritos", description: "Instrucciones para autores y formulario de envío de manuscritos." };
export const dynamic = "force-dynamic";

const guide: { id: string; title: string; items: string[] }[] = [
  { id: "preparacion", title: "Preparación del manuscrito", items: [
    "Antes de enviar, compruebe que el trabajo se ajusta al alcance de la revista y al tipo de contribución elegido.",
    "Estructura recomendada para artículos originales: título, resumen y abstract (máx. 300 palabras), palabras clave (3–10), introducción, materiales y métodos, resultados, discusión, agradecimientos, referencias.",
    "Prepare una versión anonimizada: elimine nombres, afiliaciones y autocitas identificables del archivo principal.",
  ] },
  { id: "formato", title: "Formato", items: [
    "Archivos DOCX, ODT o LaTeX (se acepta PDF en la evaluación inicial). Texto a doble espacio, líneas y páginas numeradas.",
    "Nombres científicos en cursiva y, en la primera mención, con su autoría. Unidades del Sistema Internacional.",
    "Coordenadas en grados decimales (WGS84); altitudes en metros sobre el nivel del mar.",
  ] },
  { id: "figuras", title: "Figuras", items: [
    "Envíe cada figura como archivo independiente: TIFF o JPEG de 300 ppp como mínimo; gráficos y mapas preferiblemente vectoriales (SVG, PDF).",
    "Incluya escala en fotografías de especímenes y la fuente de las capas base en los mapas. Consulte la Política de imágenes.",
  ] },
  { id: "tablas", title: "Tablas", items: [
    "Tablas editables (no imágenes), numeradas con leyenda autoexplicativa. Las tablas extensas se publican como material suplementario en CSV.",
  ] },
  { id: "referencias", title: "Referencias", items: [
    "Estilo autor-año en el texto (Apellido, año). Lista final en orden alfabético, con DOI siempre que exista.",
    "Las obras taxonómicas originales deben citarse cuando se mencione la autoría de un nombre en el contexto de actos nomenclaturales.",
  ] },
  { id: "etica", title: "Ética", items: [
    "Declare los permisos de colecta, exportación y acceso a recursos genéticos, y la aprobación de comités de ética cuando corresponda.",
    "Declare el uso de herramientas de inteligencia artificial según la política correspondiente.",
  ] },
  { id: "datos", title: "Datos", items: [
    "Indique dónde están disponibles los datos (repositorio e identificador persistente). Para registros de ocurrencia, use el estándar Darwin Core.",
    "Los artículos taxonómicos deben indicar el depósito del material tipo en colecciones accesibles.",
  ] },
  { id: "suplementario", title: "Material suplementario", items: [
    "Datos tabulares, secuencias, claves interactivas, vídeos o audios. Cada archivo debe tener una breve descripción y se citará en el texto como S1, S2…",
  ] },
  { id: "proceso", title: "Proceso editorial", items: [
    "Tras el envío, el sistema asigna un identificador HUMB-AAAA-NNNN. El equipo editorial verifica alcance y formato y, si procede, envía el manuscrito a revisión por pares doble ciego (mínimo dos revisores).",
    "La decisión puede ser aceptar, revisión menor, revisión mayor o rechazar. Las versiones corregidas se suben desde el panel del autor junto con una respuesta punto por punto.",
  ] },
];

export default async function SubmitPage() {
  const user = await getCurrentUser();
  const author = user ? await prisma.author.findUnique({ where: { userId: user.id } }) : null;
  return (
    <>
      <PageHeader eyebrow="Para autores" title="Enviar un manuscrito" lead="Lea las instrucciones antes de preparar su envío. La publicación en HUMBOLDTIANA no tiene costo para los autores." />
      <div className="container grid gap-12 py-12 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Instrucciones" className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="eyebrow mb-3">Instrucciones para autores</h2>
          <ol className="space-y-1 border-l border-line text-sm">
            {guide.map((g, i) => <li key={g.id}><a href={`#${g.id}`} className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-ink-muted hover:border-forest-700 hover:text-forest-700">{i + 1}. {g.title}</a></li>)}
            <li><a href="#formulario" className="-ml-px block border-l-2 border-forest-700 py-1 pl-3 font-medium text-forest-800">Formulario de envío</a></li>
          </ol>
        </nav>
        <div className="min-w-0">
          <div className="space-y-8">
            {guide.map((g, i) => (
              <section key={g.id} id={g.id} className="scroll-mt-28">
                <h2 className="font-serif text-2xl font-semibold"><span className="mr-2 font-mono text-base text-forest-700">{i + 1}.</span>{g.title}</h2>
                <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 text-ink-soft">{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </section>
            ))}
            <ol className="grid gap-2 rounded-[3px] border border-line bg-white p-5 text-sm sm:grid-cols-4">
              {AUTHOR_TIMELINE.map((s, i) => <li key={s.label}><span className="font-mono text-xs text-forest-700">{i + 1}</span> <span className="font-medium">{s.label}</span><span className="block text-xs text-ink-muted">{s.hint}</span></li>)}
            </ol>
          </div>
          <section id="formulario" className="mt-14 scroll-mt-28">
            <h2 className="section-title mb-6">Formulario de envío</h2>
            {user ? (
              <SubmissionForm defaultAuthor={{ name: user.name.replace(/\s*\(DEMO\)$/, ""), email: user.email, affiliation: author?.affiliation ?? "", orcid: author?.orcid ?? "" }} />
            ) : (
              <div className="card p-8 text-center">
                <p className="font-serif text-xl">Para enviar un manuscrito necesita una cuenta de autor.</p>
                <p className="mt-2 text-sm text-ink-muted">Así podrá seguir el estado del envío, responder a las revisiones y subir versiones corregidas.</p>
                <div className="mt-6 flex justify-center gap-3">
                  <Link href="/registro" className="btn-primary">Crear cuenta</Link>
                  <Link href="/ingresar?next=/envio%23formulario" className="btn-secondary">Ingresar</Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
