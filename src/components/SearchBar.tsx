"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, FileText, Leaf, User, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type SuggestResponse = {
  articles: { slug: string; title: string; year: number | null }[];
  taxa: { id: string; scientificName: string; commonName: string | null; rank: string }[];
  authors: { slug: string; name: string; affiliation: string | null }[];
};

export function SearchBar({ variant = "header", placeholder }: { variant?: "hero" | "header"; placeholder?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<SuggestResponse | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setData(null);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (res.ok) {
          setData(await res.json());
          setOpen(true);
        }
      } catch {
        // abortado
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [q]);

  const hasResults = !!data && (data.articles.length > 0 || data.taxa.length > 0 || data.authors.length > 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/buscar?q=${encodeURIComponent(q.trim())}` : "/buscar");
  };

  return (
    <div ref={boxRef} className={cn("relative", variant === "hero" ? "max-w-xl" : "w-[290px]")}>
      <form
        onSubmit={submit}
        role="search"
        className={cn(
          variant === "hero"
            ? "flex h-14 items-stretch overflow-hidden rounded-full bg-white p-1.5 shadow-xl shadow-black/20 ring-1 ring-white/20 focus-within:ring-2 focus-within:ring-gold-soft"
            : "flex h-10 items-center overflow-hidden rounded-full border border-line-strong bg-paper focus-within:border-forest-600 focus-within:bg-white",
        )}
      >
        <label htmlFor={`search-${variant}`} className="sr-only">Buscar en Humboldtiana</label>
        {variant === "hero" && <Search className="ml-3.5 h-[18px] w-[18px] self-center text-ink-faint" aria-hidden />}
        <input
          id={`search-${variant}`}
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => { if (hasResults) setOpen(true); }}
          autoComplete="off"
          placeholder={placeholder ?? (variant === "hero" ? "Taxón, autor, región, palabra clave…" : "Buscar artículos, taxones, autores")}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-faint",
            variant === "hero" ? "px-3 text-[15px]" : "h-full px-3 text-sm",
          )}
        />
        {variant === "hero" ? (
          <button className="rounded-full bg-forest-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-800">Buscar</button>
        ) : (
          <button className="flex h-full w-10 items-center justify-center text-ink-soft hover:text-forest-700" aria-label="Buscar">
            <Search className="h-4 w-4" />
          </button>
        )}
      </form>

      {open && hasResults && data && (
        <div
          className={cn(
            "absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-white text-left text-ink shadow-2xl",
            variant === "header" && "w-[360px] right-0 left-auto",
          )}
        >
          <div className="max-h-[380px] divide-y divide-line overflow-y-auto">
            {data.articles.length > 0 && (
              <div className="p-2.5">
                <p className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">Artículos</p>
                <ul>
                  {data.articles.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/articulos/${a.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-forest-50"
                      >
                        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                        <span className="line-clamp-2 font-serif leading-snug text-ink">{a.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.taxa.length > 0 && (
              <div className="p-2.5">
                <p className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">Taxones</p>
                <ul>
                  {data.taxa.map((t) => (
                    <li key={t.id}>
                      <Link
                        href={`/biodiversidad/${t.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-forest-50"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Leaf className="h-3.5 w-3.5 text-forest-600" />
                          <em className="font-serif text-ink">{t.scientificName}</em>
                          {t.commonName && <span className="text-xs text-ink-muted">· {t.commonName}</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.authors.length > 0 && (
              <div className="p-2.5">
                <p className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">Autores</p>
                <ul>
                  {data.authors.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/autores/${a.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-forest-50"
                      >
                        <User className="h-3.5 w-3.5 text-ink-muted" />
                        <span className="font-medium text-ink">{a.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Link
            href={`/buscar?q=${encodeURIComponent(q.trim())}`}
            onClick={() => setOpen(false)}
            className="flex items-center justify-between border-t border-line bg-paper-warm px-4 py-2.5 text-xs font-medium text-forest-700 hover:bg-forest-50"
          >
            <span>Ver todos los resultados para «{q.trim()}»</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
