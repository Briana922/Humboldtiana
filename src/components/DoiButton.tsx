"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";

/** «Ver DOI»: abre doi.org si el DOI es real; si es un ejemplo, explica por qué no se resuelve. */
export function DoiButton({ doi, isExample, className }: { doi: string; isExample: boolean; className?: string }) {
  const [note, setNote] = useState(false);
  if (!isExample) {
    return <a href={`https://doi.org/${doi}`} target="_blank" rel="noopener" className={cn("btn-secondary", className)}><ExternalLink className="h-4 w-4" />Ver DOI</a>;
  }
  return (
    <span className="relative">
      <button type="button" className={cn("btn-secondary", className)} onClick={() => setNote((v) => !v)} aria-expanded={note}>
        <ExternalLink className="h-4 w-4" />Ver DOI
      </button>
      {note && (
        <span role="status" className="absolute right-0 top-full z-20 mt-2 w-72 rounded-[3px] border border-line bg-white p-3 text-xs leading-relaxed text-ink-soft ">
          <strong className="block text-[#9b3326]">DOI de ejemplo</strong>
          <span className="font-mono">{doi}</span> no está registrado en ninguna agencia DOI, por lo que no se resuelve en doi.org. Cuando la revista obtenga un prefijo real, este botón enlazará al registro.
        </span>
      )}
    </span>
  );
}
