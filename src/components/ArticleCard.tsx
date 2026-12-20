import Link from "next/link";
import { FileText, BookOpen } from "lucide-react";
import type { ArticleCardData } from "@/lib/articles";
import { toCitationData } from "@/lib/articles";
import { articleTypeLabel } from "@/lib/labels";
import { formatDate, pages } from "@/lib/format";
import { inline, stripInline } from "@/lib/rich-text";
import { strList } from "@/lib/json";
import { CiteButton } from "./CiteButton";
import { DemoBadge } from "./DemoBadge";
import { DoiLink } from "./DoiLink";

export function AuthorList({ authors, link = true, max }: { authors: ArticleCardData["authors"]; link?: boolean; max?: number }) {
  const shown = max ? authors.slice(0, max) : authors;
  return (
    <span>
      {shown.map((x, i) => (
        <span key={x.authorId}>
          {i > 0 && ", "}
          {link ? <Link href={`/autores/${x.author.slug}`} className="hover:text-forest-700 hover:underline">{x.author.givenName} {x.author.familyName}</Link> : `${x.author.givenName} ${x.author.familyName}`}
          {x.isCorresponding && <span className="text-forest-700" title="Autor de correspondencia">*</span>}
        </span>
      ))}
      {max && authors.length > max && <span> et al.</span>}
    </span>
  );
}

/** Entrada de artículo en listados, al estilo de los índices de las revistas científicas. */
export function ArticleCard({ article: a, variant = "full", thumbnail = true, boxed = false }: { article: ArticleCardData; variant?: "full" | "compact"; thumbnail?: boolean; boxed?: boolean }) {
  const pr = pages(a.firstPage, a.lastPage);
  const summary = stripInline(a.abstract).replace(/^ARTÍCULO DE DEMOSTRACIÓN\.\s*/, "");
  const keywords = strList(a.keywords);
  const thumb = thumbnail && variant === "full" ? a.figures?.[0] : undefined;
  return (
    <article className={boxed ? "card flex h-full gap-5 p-5 transition-shadow hover:shadow-lg sm:gap-7 sm:p-7" : "flex gap-5 border-b border-line py-6 first:pt-0 last:border-b-0 sm:gap-7"}>
      <div className="min-w-0 flex-1">
        <p className="meta flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-forest-700">{articleTypeLabel[a.type]}</span>
          <span aria-hidden className="text-line-strong">|</span>
          <span>Acceso abierto</span>
          {a.publishedAt && <><span aria-hidden className="text-line-strong">|</span><span>Publicado: {formatDate(a.publishedAt)}</span></>}
          {a.isDemo && <DemoBadge />}
        </p>
        <h3 className={variant === "full" ? "mt-2 font-serif text-[1.28rem] font-semibold leading-snug text-ink" : "mt-1.5 font-serif text-[1.08rem] font-semibold leading-snug text-ink"}>
          <Link href={`/articulos/${a.slug}`} className="decoration-1 underline-offset-[3px] hover:text-forest-800 hover:underline">{inline(a.title)}</Link>
        </h3>
        <p className="mt-1.5 text-[14px] text-ink-soft"><AuthorList authors={a.authors} max={variant === "compact" ? 3 : 6} /></p>
        {variant === "full" && <p className="mt-2 line-clamp-2 text-[14.5px] leading-relaxed text-ink-muted">{summary}</p>}
        {variant === "full" && keywords.length > 0 && (
          <p className="meta mt-2" aria-label="Palabras clave">
            <span className="font-medium text-ink-soft">Palabras clave:</span>{" "}
            {keywords.slice(0, 5).map((k, i) => (
              <span key={k}>{i > 0 && " · "}<Link href={`/buscar?keyword=${encodeURIComponent(k)}`} className="hover:text-forest-700 hover:underline">{k}</Link></span>
            ))}
          </p>
        )}
        <p className="meta mt-2">
          <i className="font-serif text-[13.5px] text-ink-soft">Humboldtiana</i>
          {a.issue && <> {a.issue.volume.number}({a.issue.number})</>}
          {pr && <>: {pr}</>}
          {a.doi && <> · <DoiLink doi={a.doi} isExample={a.doiIsExample} className="!text-[12px]" /></>}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link href={`/articulos/${a.slug}`} className="btn-primary btn-sm"><BookOpen className="h-3.5 w-3.5" />Leer artículo</Link>
          <a href={`/api/articles/${a.id}/pdf`} className="btn-secondary btn-sm" target="_blank" rel="noopener"><FileText className="h-3.5 w-3.5" />PDF</a>
          <CiteButton data={toCitationData(a)} isDemo={a.isDemo} doiIsExample={a.doiIsExample} size="sm" />
        </div>
      </div>
      {thumb && (
        <Link href={`/articulos/${a.slug}`} className="hidden w-[150px] shrink-0 self-start overflow-hidden rounded-xl border border-line bg-paper-warm sm:block md:w-[180px]" tabIndex={-1} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumb.imageUrl} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </Link>
      )}
    </article>
  );
}
