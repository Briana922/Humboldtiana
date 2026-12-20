import Image from "next/image";

/**
 * Ilustración principal generada con Nano Banana en estilo litografía naturalista del siglo XIX,
 * inspirada en el «Tableau physique des Andes» de Alexander von Humboldt y Aimé Bonpland.
 */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <div className={`group relative overflow-hidden rounded-2xl bg-[#f8f5ee] ${className ?? ""}`}>
      <Image
        src="/illustrations/hero-andes.jpg"
        alt="Lámina naturalista de perfil altitudinal andino con cinturones de vegetación, retícula cartográfica y fauna neotropical"
        width={1200}
        height={900}
        priority
        className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
      />
      {/* Marco sutil de lámina científica */}
      <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-gold/35" aria-hidden />
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-forest-900/80 px-3 py-1.5 font-mono text-[10.5px] tracking-wide text-gold-faint backdrop-blur-sm">
        <span>4800 m · Nieves → Páramo → Bosque nublado → Amazonía</span>
        <span className="text-gold-soft">78°W – 72°W · Andes</span>
      </div>
    </div>
  );
}
