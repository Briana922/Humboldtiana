import { Fragment, type ReactNode } from "react";

type InlineOptions = {
  linkFigures?: boolean;
};

/**
 * Formato científico en línea seguro (sin HTML ni riesgo de XSS):
 * - **negrita**, *cursiva* (nombres científicos), `código`
 * - ~subíndice~ (p. ej. CO~2~) y ^superíndice^ (p. ej. m^2^)
 * - Opcionalmente enlaza referencias cruzadas a Figuras y Tablas (Figura 1, Fig. 2, Tabla 1).
 */
export function inline(text: string, opts: InlineOptions = {}): ReactNode {
  const out: ReactNode[] = [];
  const tokenPattern = opts.linkFigures
    ? /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\^[^\s^]+\^|~[^\s~]+~|\b(?:Figuras?|Figs?\.)\s*\d+(?:\s*[–-]\s*\d+)?|\bTablas?\s*\d+)/g
    : /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\^[^\s^]+\^|~[^\s~]+~)/g;

  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = tokenPattern.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) {
      out.push(<strong key={i++}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("*")) {
      out.push(<em key={i++}>{tok.slice(1, -1)}</em>);
    } else if (tok.startsWith("`")) {
      out.push(<code key={i++} className="rounded bg-paper-warm px-1 py-0.5 font-mono text-[0.88em] text-forest-800">{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith("^")) {
      out.push(<sup key={i++} className="text-[0.75em]">{tok.slice(1, -1)}</sup>);
    } else if (tok.startsWith("~")) {
      out.push(<sub key={i++} className="text-[0.75em]">{tok.slice(1, -1)}</sub>);
    } else if (/^(?:Figuras?|Figs?\.)/i.test(tok)) {
      const num = tok.match(/\d+/)?.[0];
      out.push(
        <a key={i++} href={num ? `#fig-${num}` : "#figuras"} className="font-medium text-forest-700 underline decoration-forest-300 underline-offset-2 hover:decoration-forest-700">
          {tok}
        </a>,
      );
    } else if (/^Tablas?/i.test(tok)) {
      const num = tok.match(/\d+/)?.[0];
      out.push(
        <a key={i++} href={num ? `#tab-${num}` : "#tablas"} className="font-medium text-forest-700 underline decoration-forest-300 underline-offset-2 hover:decoration-forest-700">
          {tok}
        </a>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((n, k) => <Fragment key={k}>{n}</Fragment>)}</>;
}

export function stripInline(text: string) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\^([^\s^]+)\^/g, "$1")
    .replace(/~([^\s~]+)~/g, "$1");
}

/**
 * Renderiza bloques de texto científico: párrafos, subencabezados ###, listas con "- " o "1. ", y citas "> ".
 */
export function Paragraphs({ text, className, linkFigures = false }: { text: string; className?: string; linkFigures?: boolean }) {
  const blocks = text.trim().split(/\n{2,}/).filter(Boolean);
  return (
    <>
      {blocks.map((block, i) => {
        const t = block.trim();
        if (t.startsWith("### ")) return <h3 key={i}>{inline(t.slice(4), { linkFigures })}</h3>;
        const lines = t.split("\n");
        if (lines.length > 1 && lines.every((l) => /^- /.test(l.trim()))) {
          return (
            <ul key={i} className="my-4 list-disc space-y-1.5 pl-6">
              {lines.map((l, j) => <li key={j}>{inline(l.trim().slice(2), { linkFigures })}</li>)}
            </ul>
          );
        }
        if (lines.length > 1 && lines.every((l) => /^\d+\.\s/.test(l.trim()))) {
          return (
            <ol key={i} className="my-4 list-decimal space-y-1.5 pl-6">
              {lines.map((l, j) => <li key={j}>{inline(l.trim().replace(/^\d+\.\s/, ""), { linkFigures })}</li>)}
            </ol>
          );
        }
        if (t.startsWith("> ")) {
          return (
            <blockquote key={i} className="my-5 border-l-3 border-gold bg-paper-warm/70 px-4 py-3 italic text-ink-soft">
              {inline(t.replace(/^> /gm, ""), { linkFigures })}
            </blockquote>
          );
        }
        return <p key={i} className={className}>{inline(t, { linkFigures })}</p>;
      })}
    </>
  );
}

/** Markdown restringido para políticas: ## / ### encabezados, listas con "- " o "1. ", párrafos. */
export function MarkdownLite({ source }: { source: string }) {
  const blocks = source.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const t = b.trim();
        if (t.startsWith("### ")) return <h3 key={i}>{inline(t.slice(4))}</h3>;
        if (t.startsWith("## ")) {
          const text = t.slice(3);
          return <h2 key={i} id={text.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}>{inline(text)}</h2>;
        }
        const lines = t.split("\n");
        if (lines.every((l) => /^- /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
        if (t.startsWith("> ")) return <blockquote key={i}>{inline(t.replace(/^> /gm, ""))}</blockquote>;
        return <p key={i}>{inline(t.replace(/\n/g, " "))}</p>;
      })}
    </>
  );
}
