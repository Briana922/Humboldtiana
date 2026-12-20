"use client";

import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";

export function LanguageSwitcher({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const router = useRouter();

  const switchTo = (next: Locale) => {
    if (next === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  return (
    <div className={cn("inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[11px]", compact && "border-line-strong bg-white text-ink")}>
      <Globe className="h-3 w-3 opacity-75" aria-hidden />
      {(["es", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => switchTo(lang)}
          aria-pressed={locale === lang}
          className={cn(
            "rounded-full px-1.5 py-px font-mono uppercase transition-colors",
            locale === lang
              ? compact
                ? "bg-forest-700 font-semibold text-white"
                : "bg-gold-soft font-semibold text-forest-900"
              : "opacity-70 hover:opacity-100",
          )}
        >
          {lang}
        </button>
      ))}
    </div>
  );
}
