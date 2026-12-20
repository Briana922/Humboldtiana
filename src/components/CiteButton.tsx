"use client";

import { useEffect, useRef, useState } from "react";
import { Quote, Copy, Check, Download, X } from "lucide-react";
import { CITATION_FORMATS, formatCitation, type CitationData, type CitationFormat } from "@/lib/citation";
import { cn } from "@/lib/cn";

export function CiteButton({ data, isDemo, doiIsExample, size = "md", className }: { data: CitationData; isDemo?: boolean; doiIsExample?: boolean; size?: "sm" | "md"; className?: string }) {
  const [open, setOpen] = useState(false);
  const [fmt, setFmt] = useState<CitationFormat>("apa");
  const [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const text = formatCitation({ ...data, publishedAt: data.publishedAt ? new Date(data.publishedAt) : null }, fmt);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const download = () => {
    const f = CITATION_FORMATS.find((x) => x.id === fmt)!;
    const url = URL.createObjectURL(new Blob([text], { type: f.mime }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `humboldtiana-cita.${f.ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("btn-secondary", size === "sm" && "btn-sm", className)}>
        <Quote className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />Citar
      </button>
      <dialog ref={dialog} onClose={() => setOpen(false)} className="w-[min(640px,calc(100vw-2rem))] rounded-[3px] border border-line p-0 shadow-xl backdrop:bg-ink/40" aria-labelledby="cite-title">
        {open && (
          <div className="p-5 md:p-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 id="cite-title" className="font-serif text-xl font-semibold">Citar artículo</h2>
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost p-1" aria-label="Cerrar"><X className="h-5 w-5" /></button>
            </div>
            <div role="tablist" aria-label="Formato de cita" className="mb-3 flex flex-wrap gap-1 rounded-[3px] bg-paper-warm p-1">
              {CITATION_FORMATS.map((f) => (
                <button key={f.id} role="tab" aria-selected={fmt === f.id} type="button" onClick={() => setFmt(f.id)}
                  className={cn("flex-1 rounded-md px-3 py-1.5 text-sm", fmt === f.id ? "bg-white font-medium text-forest-800 shadow-sm" : "text-ink-muted hover:text-ink")}>
                  {f.label}
                </button>
              ))}
            </div>
            <pre className={cn("max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-[3px] border border-line bg-paper p-4 text-sm leading-relaxed text-ink", fmt === "bibtex" || fmt === "ris" ? "font-mono text-xs" : "font-serif")}>{text}</pre>
            {(isDemo || doiIsExample) && (
              <p className="mt-3 text-xs text-[#9b3326]">Artículo DEMO: autores y DOI ficticios, incluidos solo para demostrar el sistema de citación.</p>
            )}
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={download} className="btn-secondary"><Download className="h-4 w-4" />Descargar .{CITATION_FORMATS.find((x) => x.id === fmt)!.ext}</button>
              <button type="button" onClick={copy} className="btn-primary">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copiado" : "Copiar"}</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
