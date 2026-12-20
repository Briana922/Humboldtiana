import { doiUrl } from "@/lib/doi";

/** Muestra un DOI. Los DOI de ejemplo no se enlazan a doi.org porque no están registrados. */
export function DoiLink({ doi, isExample, className = "" }: { doi: string; isExample: boolean; className?: string }) {
  if (isExample) {
    return (
      <span className={`font-mono text-xs text-ink-muted ${className}`} title="DOI de ejemplo: no registrado en ninguna agencia DOI">
        https://doi.org/{doi} <span className="demo-badge ml-1">ejemplo</span>
      </span>
    );
  }
  return (
    <a href={doiUrl(doi)} className={`font-mono text-xs text-forest-700 hover:underline ${className}`} rel="noopener">
      {doiUrl(doi)}
    </a>
  );
}
