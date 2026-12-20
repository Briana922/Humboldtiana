"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import {
  ZoomIn,
  ZoomOut,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  BookOpen,
  Type,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { inline } from "@/lib/rich-text";

/** Barra fija de progreso de lectura en la parte superior del viewport. */
export function ReadingProgressBar() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      setPct(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent no-print" aria-hidden>
      <div
        className="h-full bg-gradient-to-r from-forest-700 via-forest-500 to-gold transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Índice interactivo con resaltado automático de la sección activa (scroll-spy). */
export function ArticleToc({ items }: { items: { id: string; title: string }[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    if (!items.length) return;
    const els = items.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Contenido del artículo" className="lg:sticky lg:top-24 lg:self-start">
      <details className="rounded-xl border border-line bg-white p-4 lg:border-0 lg:bg-transparent lg:p-0" open>
        <summary className="cursor-pointer border-b-2 border-ink pb-2 font-sans text-[13px] font-semibold text-ink lg:pointer-events-none lg:list-none">
          Secciones
        </summary>
        <ol className="mt-2.5 space-y-0.5 text-[13.5px]">
          {items.map((t) => {
            const active = activeId === t.id;
            return (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "block border-l-2 py-1.5 pl-3 transition-colors",
                    active
                      ? "border-forest-700 bg-forest-50/70 font-medium text-forest-800"
                      : "border-transparent text-ink-muted hover:border-forest-300 hover:text-ink",
                  )}
                >
                  {t.title}
                </a>
              </li>
            );
          })}
        </ol>
      </details>
    </nav>
  );
}

/** Controles de confort de lectura (tamaño de fuente, tema y modo enfoque). */
export function ReaderControls({ targetId }: { targetId: string }) {
  const [scale, setScale] = useState<"sm" | "md" | "lg">("md");
  const [theme, setTheme] = useState<"paper" | "sepia" | "night">("paper");
  const [focusMode, setFocusMode] = useState(false);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.dataset.readerScale = scale;
    el.dataset.readerTheme = theme;
    el.dataset.readerFocus = focusMode ? "on" : "off";
  }, [targetId, scale, theme, focusMode]);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-paper-warm/70 px-3 py-2 text-xs no-print" role="region" aria-label="Preferencias de lectura">
      <span className="inline-flex items-center gap-1 font-medium text-ink-muted">
        <Type className="h-3.5 w-3.5" aria-hidden />Texto:
      </span>
      <div className="inline-flex overflow-hidden rounded-full border border-line-strong bg-white">
        {([["sm", "A−"], ["md", "A"], ["lg", "A+"]] as const).map(([v, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => setScale(v)}
            aria-pressed={scale === v}
            className={cn("px-2.5 py-1 font-medium transition-colors", scale === v ? "bg-forest-700 text-white" : "text-ink-soft hover:bg-paper-warm")}
          >
            {label}
          </button>
        ))}
      </div>

      <span className="mx-1 hidden h-4 w-px bg-line sm:inline-block" aria-hidden />

      <div className="inline-flex overflow-hidden rounded-full border border-line-strong bg-white">
        <button
          type="button"
          onClick={() => setTheme("paper")}
          aria-pressed={theme === "paper"}
          title="Tema Papel"
          className={cn("inline-flex items-center gap-1 px-2.5 py-1 transition-colors", theme === "paper" ? "bg-forest-700 text-white" : "text-ink-soft hover:bg-paper-warm")}
        >
          <Sun className="h-3 w-3" />Papel
        </button>
        <button
          type="button"
          onClick={() => setTheme("sepia")}
          aria-pressed={theme === "sepia"}
          title="Tema Sepia"
          className={cn("inline-flex items-center gap-1 px-2.5 py-1 transition-colors", theme === "sepia" ? "bg-earth-600 text-white" : "text-ink-soft hover:bg-paper-warm")}
        >
          <BookOpen className="h-3 w-3" />Sepia
        </button>
        <button
          type="button"
          onClick={() => setTheme("night")}
          aria-pressed={theme === "night"}
          title="Tema Noche"
          className={cn("inline-flex items-center gap-1 px-2.5 py-1 transition-colors", theme === "night" ? "bg-ink text-white" : "text-ink-soft hover:bg-paper-warm")}
        >
          <Moon className="h-3 w-3" />Noche
        </button>
      </div>

      <button
        type="button"
        onClick={() => setFocusMode((v) => !v)}
        aria-pressed={focusMode}
        className={cn(
          "ml-auto hidden items-center gap-1.5 rounded-full border px-3 py-1 font-medium transition-colors lg:inline-flex",
          focusMode
            ? "border-forest-700 bg-forest-700 text-white"
            : "border-line-strong bg-white text-ink-soft hover:border-forest-500 hover:text-forest-700",
        )}
      >
        {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        {focusMode ? "Salir de modo lectura" : "Modo lectura"}
      </button>
    </div>
  );
}

export type FigureItem = {
  id: string;
  label: string;
  caption: string;
  imageUrl: string;
  altText: string | null;
  credit: string | null;
};

/** Galería de figuras científicas con visor lightbox interactivo y zoom. */
export function FigureGallery({ figures }: { figures: FigureItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [zoom, setZoom] = useState<1 | 1.75 | 2.5>(1);

  const active = openIdx !== null ? figures[openIdx] : null;

  useEffect(() => {
    if (openIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null);
      if (e.key === "ArrowRight") {
        setZoom(1);
        setOpenIdx((i) => (i === null ? null : (i + 1) % figures.length));
      }
      if (e.key === "ArrowLeft") {
        setZoom(1);
        setOpenIdx((i) => (i === null ? null : (i - 1 + figures.length) % figures.length));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [openIdx, figures.length]);

  const cycleZoom = () => setZoom((z) => (z === 1 ? 1.75 : z === 1.75 ? 2.5 : 1));

  return (
    <>
      <div className="mt-4 space-y-8">
        {figures.map((f, idx) => {
          const numMatch = f.label.match(/\d+/);
          const anchor = numMatch ? `fig-${numMatch[0]}` : `fig-${idx + 1}`;
          return (
            <figure key={f.id} id={anchor} className="scroll-mt-28 overflow-hidden rounded-xl border border-line bg-white shadow-sm">
              <button
                type="button"
                onClick={() => { setZoom(1); setOpenIdx(idx); }}
                className="group relative block w-full cursor-zoom-in bg-paper p-3 text-left focus-visible:outline-none"
                aria-label={`Ampliar ${f.label}`}
              >
                <Image
                  src={f.imageUrl}
                  alt={f.altText ?? f.label}
                  width={1200}
                  height={800}
                  className="mx-auto h-auto max-h-[540px] w-auto rounded-lg transition-transform duration-300 group-hover:scale-[1.01]"
                />
                <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-forest-900/80 px-3 py-1 text-xs font-medium text-white opacity-90 shadow backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-3.5 w-3.5" />Ampliar lámina
                </span>
              </button>
              <figcaption className="border-t border-line bg-white p-4 text-sm leading-relaxed text-ink-soft">
                <strong className="font-semibold text-ink">{f.label}.</strong> {inline(f.caption)}{" "}
                {f.credit && <span className="text-ink-faint">({f.credit})</span>}
              </figcaption>
            </figure>
          );
        })}
      </div>

      {active && typeof document !== "undefined" && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${active.label}: visor ampliado`}
          className="fixed inset-0 z-[100] flex flex-col bg-black/90 text-white backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-semibold">{active.label}</p>
              <p className="text-xs text-white/60">
                Figura {(openIdx ?? 0) + 1} de {figures.length} · Zoom {Math.round(zoom * 100)}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleZoom}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
              >
                {zoom > 1 ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                {zoom === 1 ? "Ampliar" : zoom === 1.75 ? "Más zoom" : "Restablecer"}
              </button>
              <a
                href={active.imageUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
              >
                <ExternalLink className="h-3.5 w-3.5" />Original
              </a>
              <button
                type="button"
                onClick={() => setOpenIdx(null)}
                aria-label="Cerrar visor"
                className="rounded-full bg-white/10 p-2 hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8" onClick={(e) => { if (e.target === e.currentTarget) setOpenIdx(null); }}>
            {figures.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => { setZoom(1); setOpenIdx((i) => (i === null ? 0 : (i - 1 + figures.length) % figures.length)); }}
                  aria-label="Figura anterior"
                  className="fixed left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white ring-1 ring-white/20 hover:bg-black/80"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => { setZoom(1); setOpenIdx((i) => (i === null ? 0 : (i + 1) % figures.length)); }}
                  aria-label="Figura siguiente"
                  className="fixed right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white ring-1 ring-white/20 hover:bg-black/80"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.imageUrl}
              alt={active.altText ?? active.label}
              onClick={cycleZoom}
              style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
              className={cn(
                "max-h-[72vh] max-w-full rounded-lg bg-[#f8f5ee] shadow-2xl transition-transform duration-200",
                zoom > 1 ? "cursor-zoom-out" : "cursor-zoom-in",
              )}
            />
          </div>

          <div className="border-t border-white/10 bg-black/70 px-4 py-3 text-center text-sm text-white/85 sm:px-8">
            <strong className="font-semibold text-gold-soft">{active.label}.</strong> {inline(active.caption)}{" "}
            {active.credit && <span className="text-white/55">({active.credit})</span>}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

/** Beacon cliente que registra una vista única por sesión (evita inflar métricas con bots o SSR). */
export function ViewBeacon({ articleId }: { articleId: string }) {
  useEffect(() => {
    const key = `humb-viewed:${articleId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage no disponible
    }
    fetch(`/api/articles/${articleId}/view`, { method: "POST", keepalive: true }).catch(() => {});
  }, [articleId]);
  return null;
}
