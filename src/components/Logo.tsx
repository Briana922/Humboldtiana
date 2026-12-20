import Link from "next/link";
import { cn } from "@/lib/cn";

/** Marca: brújula + silueta montañosa + hoja-aguja apuntando al norte + línea cartográfica. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#fbfaf6" stroke="#22482e" strokeWidth="2.5" />
      <g stroke="#a8863a" strokeWidth="1.6" strokeLinecap="round">
        <line x1="32" y1="3.5" x2="32" y2="8" /><line x1="60.5" y1="32" x2="56" y2="32" /><line x1="32" y1="60.5" x2="32" y2="56" /><line x1="3.5" y1="32" x2="8" y2="32" />
      </g>
      <path d="M9.5 44 L22 28 L27.5 34 L36 20 L54.5 44 Z" fill="#22482e" />
      <path d="M36 20 L40.2 25.6 L37.2 24.6 L35.4 27.2 L33.8 23.6 Z" fill="#fbfaf6" opacity=".9" />
      <path d="M11 49.5 C18 46.5 24 52 32 49 S46 46 53 49.5" fill="none" stroke="#a8863a" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M36 19 C33 15 33.5 10.5 36 7.5 C38.5 10.5 39 15 36 19 Z" fill="#558a63" />
      <line x1="36" y1="9" x2="36" y2="18.5" stroke="#fbfaf6" strokeWidth=".8" />
    </svg>
  );
}

export function Logo({ compact = false, inverted = false, className }: { compact?: boolean; inverted?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex min-w-0 items-center gap-3 sm:gap-3.5", className)} aria-label="HUMBOLDTIANA, inicio">
      <LogoMark className="h-9 w-9 shrink-0 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
      <span className="flex min-w-0 flex-col">
        <span className={cn("font-serif text-[1.2rem] font-semibold leading-none tracking-[0.12em] sm:text-[1.45rem] lg:text-[1.85rem]", inverted ? "text-white" : "text-ink")}>HUMBOLDTIANA</span>
        {!compact && (
          <span className={cn("mt-1.5 hidden text-[11.5px] leading-tight md:block", inverted ? "text-white/70" : "text-ink-muted")}>
            Revista Internacional de Biodiversidad, Historia Natural y Ciencias de la Vida
          </span>
        )}
      </span>
    </Link>
  );
}
