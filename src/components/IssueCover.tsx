import Image from "next/image";
import { cn } from "@/lib/cn";

type Props = {
  coverImage?: string | null;
  volume: number;
  number: number;
  year: number;
  title?: string | null;
  isDemo?: boolean;
  priority?: boolean;
  compact?: boolean;
  className?: string;
};

/**
 * Portada editorial de un número de HUMBOLDTIANA.
 * Combina la ilustración de portada (Nano Banana o subida por el editor) con la cabecera
 * tipográfica nítida de la revista, garantizando legibilidad y coherencia en todos los números.
 */
export function IssueCover({
  coverImage,
  volume,
  number,
  year,
  title,
  isDemo,
  priority = false,
  compact = false,
  className,
}: Props) {
  const src = coverImage || "/illustrations/cover-v1n1.jpg";
  const isLegacySvg = src.endsWith(".svg");

  if (isLegacySvg) {
    return (
      <div className={cn("relative aspect-[3/4] w-full overflow-hidden rounded-md bg-forest-900 shadow-lg", className)}>
        <Image src={src} alt={`Portada Vol. ${volume}, Núm. ${number}`} fill priority={priority} className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative aspect-[3/4] w-full overflow-hidden rounded-md bg-forest-900 text-white shadow-xl ring-1 ring-black/15 select-none",
        className,
      )}
    >
      <Image
        src={src}
        alt={`Portada de Humboldtiana Vol. ${volume}, Núm. ${number} (${year})`}
        fill
        priority={priority}
        sizes="(max-width: 768px) 80vw, 320px"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      {/* Gradientes editoriales para contraste tipográfico */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-forest-900/92 via-forest-900/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-forest-900/92 via-forest-900/55 to-transparent" />
      <div className="pointer-events-none absolute inset-2.5 border border-gold-soft/40" />

      {/* Cabecera tipográfica */}
      <div className={cn("relative z-10 flex h-full flex-col justify-between", compact ? "p-4" : "p-5")}>
        <div>
          <p className={cn("font-mono uppercase tracking-[0.2em] text-gold-soft", compact ? "text-[8px]" : "text-[9.5px]")}>
            Vol. {volume} · Núm. {number} · {year}
          </p>
          <p
            className={cn(
              "mt-1 font-serif font-semibold tracking-[0.1em] text-paper",
              compact ? "text-[1.1rem] leading-tight" : "text-[1.45rem] leading-tight",
            )}
          >
            HUMBOLDTIANA
          </p>
          <div className="mt-1.5 h-px w-10 bg-gold-soft/80" />
          <p className={cn("mt-1.5 font-sans text-white/75", compact ? "text-[8.5px] leading-snug" : "text-[10px] leading-snug")}>
            Biodiversidad · Historia Natural · Ciencias de la Vida
          </p>
        </div>

        <div>
          {title && (
            <p
              className={cn(
                "font-serif italic text-gold-faint drop-shadow-sm",
                compact ? "line-clamp-2 text-[11px] leading-snug" : "line-clamp-3 text-[13.5px] leading-snug",
              )}
            >
              {title}
            </p>
          )}
          <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-1.5 font-mono text-[8.5px] uppercase tracking-wider text-white/70">
            <span>Acceso abierto · CC BY 4.0</span>
            {isDemo && <span className="rounded bg-gold-soft/20 px-1 py-px text-gold-soft">DEMO</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
