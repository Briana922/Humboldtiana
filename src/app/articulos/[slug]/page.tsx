import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FileText, Download, Mail, Unlock, Eye, Database, FileCode, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { articleCardInclude, articleFullInclude, absoluteUrl, articleUrl, toCitationData } from "@/lib/articles";
import { articleMetadata, articleJsonLd } from "@/lib/scholarly-metadata";
import { articleTypeLabel, disciplineLabel, rankLabel, taxonRoleLabel } from "@/lib/labels";
import { formatDate, formatCoord, pages } from "@/lib/format";
import { inline, Paragraphs, stripInline } from "@/lib/rich-text";
import { disciplineList, strList } from "@/lib/json";
import { isDemoOrcid } from "@/lib/orcid";
import { site } from "@/lib/site";
import { getLocale } from "@/lib/i18n-server";
import { dict } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CiteButton } from "@/components/CiteButton";
import { ShareButton } from "@/components/ShareButton";
import { DoiButton } from "@/components/DoiButton";
import { DoiLink } from "@/components/DoiLink";
import { DemoBadge } from "@/components/DemoBadge";
import { OrcidIcon } from "@/components/OrcidIcon";
import { ArticleCard } from "@/components/ArticleCard";
import { MapView } from "@/components/map/MapView";
import { toMapData } from "@/server/map-points";
import {
  ReadingProgressBar,
  ArticleToc,
  ReaderControls,
  FigureGallery,
  ViewBeacon,
} from "@/components/ArticleReader";

type Props = { params: Promise<{ slug: string }> };
type Section = { id: string; title: string; content: string };

const getArticle = cache(async (slug: string) =>
  prisma.article.findFirst({
    where: { slug, status: { in: ["PUBLISHED", "RETRACTED"] } },
    include: { ...articleFullInclude, localities: { include: { records: { include: { taxon: true } } } } },
  }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  const m = articleMetadata(a);
  return { ...m, title: stripInline(a.title) };
}

export default async function ArticlePage({ params }: Props) {
  const [a, locale] = await Promise.all([getArticle((await params).slug), getLocale()]);
  if (!a) notFound();
  const t = dict[locale].article;

  const sections = (a.body as unknown as Section[]) ?? [];
  const keywords = strList(a.keywords);
  const keywordsEn = strList(a.keywordsEn);
  const regions = strList(a.regions);
  const disciplines = disciplineList(a.disciplines);

  const wordCount = [a.abstract, ...sections.map((s) => s.content)].join(" ").trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(wordCount / 210));

  const affiliations = Array.from(new Set(a.authors.map((x) => x.affiliation ?? x.author.affiliation).filter(Boolean))) as string[];
  const affIndex = (x: (typeof a.authors)[number]) => affiliations.indexOf((x.affiliation ?? x.author.affiliation) as string) + 1;
  const corresponding = a.authors.find((x) => x.isCorresponding);
  const pr = pages(a.firstPage, a.lastPage);
  const url = absoluteUrl(articleUrl(a));
  const oaiHost = new URL(site.url).host;
  const mapData = toMapData(a.localities.map((l) => ({ ...l, article: null })));

  // Artículos relacionados por taxones o áreas temáticas compartidas
  const otherPublished = await prisma.article.findMany({
    where: { status: "PUBLISHED", id: { not: a.id } },
    include: { ...articleCardInclude, taxa: { select: { taxonId: true } } },
    orderBy: { publishedAt: "desc" },
    take: 24,
  });
  const ownTaxa = new Set(a.taxa.map((t) => t.taxonId));
  const ownDisc = new Set(disciplines);
  const related = otherPublished
    .map((cand) => {
      const sharedTaxa = cand.taxa.filter((t) => ownTaxa.has(t.taxonId)).length;
      const sharedDisc = disciplineList(cand.disciplines).filter((d) => ownDisc.has(d)).length;
      return { cand, score: sharedTaxa * 3 + sharedDisc };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((x) => x.cand);

  const toc = [
    { id: "resumen", title: "Resumen" },
    ...(a.abstractEn ? [{ id: "abstract", title: "Abstract" }] : []),
    ...sections.map((s) => ({ id: s.id, title: s.title })),
    ...(a.figures.length ? [{ id: "figuras", title: `Figuras (${a.figures.length})` }] : []),
    ...(a.tables.length ? [{ id: "tablas", title: `Tablas (${a.tables.length})` }] : []),
    ...(a.taxa.length || a.localities.length ? [{ id: "biodiversidad", title: "Taxones y localidades" }] : []),
    ...(a.supplementary.length ? [{ id: "suplementario", title: "Material suplementario" }] : []),
    { id: "declaraciones", title: "Declaraciones" },
    ...(a.references.length ? [{ id: "referencias", title: `Referencias (${a.references.length})` }] : []),
  ];

  const Actions = ({ compact = false }: { compact?: boolean }) => (
    <>
      <a href={`/api/articles/${a.id}/pdf`} target="_blank" rel="noopener" className={compact ? "btn-primary btn-sm flex-1" : "btn-primary"}><FileText className="h-4 w-4" />PDF</a>
      <CiteButton data={toCitationData(a)} isDemo={a.isDemo} doiIsExample={a.doiIsExample} size={compact ? "sm" : "md"} className={compact ? "flex-1" : ""} />
      {!compact && <a href={`/api/articles/${a.id}/pdf?download=1`} className="btn-secondary"><Download className="h-4 w-4" />Descargar</a>}
      <ShareButton title={stripInline(a.title)} url={url} className={compact ? "btn-sm flex-1" : ""} />
      {!compact && a.doi && <DoiButton doi={a.doi} isExample={a.doiIsExample} />}
    </>
  );

  return (
    <>
      <ReadingProgressBar />
      <ViewBeacon articleId={a.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(a)).replace(/</g, "\\u003c") }} />
      <article id="article-reader-root" className="pb-24 transition-colors duration-200 lg:pb-8">
        <header className="reader-surface border-b border-line bg-white transition-colors duration-200">
          <div className="container py-7 md:py-10">
            <Breadcrumbs items={[
              { href: "/", label: "Inicio" },
              { href: "/articulos", label: "Artículos" },
              ...(a.issue ? [{ href: `/numeros/${a.issue.volume.number}/${a.issue.number}`, label: `Vol. ${a.issue.volume.number}, Núm. ${a.issue.number}` }] : []),
              { label: stripInline(a.title) },
            ]} />
            <p className="meta flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
              <span className="font-semibold text-forest-700">{articleTypeLabel[a.type]}</span>
              <span aria-hidden className="text-line-strong">|</span>
              <span className="inline-flex items-center gap-1"><Unlock className="h-3.5 w-3.5" />{t.openAccess}</span>
              {a.publishedAt && <><span aria-hidden className="text-line-strong">|</span><span>{t.published}: {formatDate(a.publishedAt)}</span></>}
              <span aria-hidden className="text-line-strong">|</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{readingMinutes} {t.readTime}</span>
              {a.isDemo && <DemoBadge label="Artículo DEMO" />}
              {a.status === "RETRACTED" && <span className="demo-badge">Retractado</span>}
            </p>
            <h1 className="mt-4 max-w-5xl font-serif text-[1.85rem] font-semibold leading-[1.18] md:text-[2.55rem]">{inline(a.title)}</h1>
            {a.titleEn && <p className="mt-3 max-w-4xl font-serif text-[1.1rem] italic leading-snug text-ink-muted" lang="en">{a.titleEn}</p>}

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[15px]" aria-label="Autores">
              {a.authors.map((x) => (
                <li key={x.authorId} className="inline-flex items-center gap-1.5">
                  <Link href={`/autores/${x.author.slug}`} className="font-medium text-ink hover:text-forest-700 hover:underline">{x.author.givenName} {x.author.familyName}</Link>
                  {affiliations.length > 1 && <sup className="text-xs text-ink-muted">{affIndex(x)}</sup>}
                  {x.isCorresponding && <a href="#correspondencia" title="Autor de correspondencia" className="text-forest-700"><Mail className="h-3.5 w-3.5" /></a>}
                  {x.author.orcid && (isDemoOrcid(x.author.orcid)
                    ? <span title={`ORCID DEMO ${x.author.orcid} (no resoluble)`}><OrcidIcon className="h-4 w-4 opacity-50 grayscale" /></span>
                    : <a href={`https://orcid.org/${x.author.orcid}`} title={`ORCID ${x.author.orcid}`} rel="noopener"><OrcidIcon className="h-4 w-4" /></a>)}
                </li>
              ))}
            </ul>
            <ol className="mt-3 space-y-0.5 text-sm text-ink-muted">
              {affiliations.map((af, i) => <li key={af}>{affiliations.length > 1 && <sup className="mr-1">{i + 1}</sup>}{af}</li>)}
            </ol>
            {corresponding && (
              <p id="correspondencia" className="mt-2 text-sm text-ink-muted">
                Autor de correspondencia: {corresponding.author.givenName} {corresponding.author.familyName}
                {a.correspondingEmail && <> · <a className="link" href={`mailto:${a.correspondingEmail}`}>{a.correspondingEmail}</a></>}
              </p>
            )}

            <dl className="mt-6 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 text-sm sm:grid-cols-4">
              {[["Recibido", a.receivedAt], ["Revisado", a.revisedAt], ["Aceptado", a.acceptedAt], ["Publicado", a.publishedAt]].map(([l, d]) => (
                <div key={l as string}><dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint">{l as string}</dt><dd className="text-ink-soft">{formatDate(d as Date | null)}</dd></div>
              ))}
            </dl>
            <div className="mt-6 hidden flex-wrap gap-2 sm:flex no-print"><Actions /></div>
            <div className="mt-5"><ReaderControls targetId="article-reader-root" /></div>
          </div>
        </header>

        <div className="reader-grid container grid gap-10 py-10 lg:grid-cols-[220px_minmax(0,1fr)_280px] xl:gap-14">
          {/* Índice interactivo (scroll-spy) */}
          <div className="reader-aside">
            <ArticleToc items={toc} />
          </div>

          {/* Cuerpo */}
          <div className="min-w-0">
            <section id="resumen" className="scroll-mt-28">
              <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Resumen</h2>
              <div className="article-body mt-3"><Paragraphs text={a.abstract} linkFigures /></div>
              <p className="text-sm"><strong className="font-medium">Palabras clave: </strong>
                {keywords.map((k, i) => <span key={k}>{i > 0 && "; "}<Link href={`/buscar?keyword=${encodeURIComponent(k)}`} className="link">{k}</Link></span>)}
              </p>
              {a.abstractEn && (
                <div id="abstract" className="mt-10 scroll-mt-28" lang="en">
                  <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Abstract</h2>
                  <div className="article-body mt-3"><Paragraphs text={a.abstractEn} linkFigures /></div>
                  {keywordsEn.length > 0 && <p className="text-sm"><strong className="font-medium">Keywords: </strong>{keywordsEn.join("; ")}</p>}
                </div>
              )}
            </section>

            <div className="article-body mt-4">
              {sections.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-28">
                  <h2>{s.title}</h2>
                  <Paragraphs text={s.content} linkFigures />
                </section>
              ))}
            </div>

            {a.figures.length > 0 && (
              <section id="figuras" className="mt-12 scroll-mt-28">
                <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Figuras</h2>
                <FigureGallery figures={a.figures} />
              </section>
            )}

            {a.tables.length > 0 && (
              <section id="tablas" className="mt-12 scroll-mt-28">
                <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Tablas</h2>
                {a.tables.map((t, idx) => {
                  const numMatch = t.label.match(/\d+/);
                  const anchor = numMatch ? `tab-${numMatch[0]}` : `tab-${idx + 1}`;
                  return (
                    <figure key={t.id} id={anchor} className="mt-4 scroll-mt-28">
                      <figcaption className="mb-2 text-sm"><strong>{t.label}.</strong> {inline(t.caption)}</figcaption>
                      <div className="overflow-x-auto rounded-lg border border-line bg-white">
                        <table className="w-full text-sm">
                          <thead className="bg-paper-warm text-left"><tr>{(t.columns as string[]).map((c) => <th key={c} scope="col" className="px-4 py-2.5 font-semibold">{c}</th>)}</tr></thead>
                          <tbody className="divide-y divide-line">{(t.rows as string[][]).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="px-4 py-2 tabular-nums">{c}</td>)}</tr>)}</tbody>
                        </table>
                      </div>
                      {t.notes && <p className="mt-1.5 text-xs text-ink-muted">{t.notes}</p>}
                    </figure>
                  );
                })}
              </section>
            )}

            {(a.taxa.length > 0 || a.localities.length > 0) && (
              <section id="biodiversidad" className="mt-12 scroll-mt-28">
                <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Taxones y localidades</h2>
                {a.taxa.length > 0 && (
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {a.taxa.map((t) => (
                      <li key={t.taxonId}>
                        <Link href={`/biodiversidad/${t.taxonId}`} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3 hover:border-forest-300">
                          <span><em className="font-serif text-[15px]">{t.taxon.scientificName}</em> <span className="text-xs text-ink-muted">{t.taxon.authorship}</span><span className="block text-xs text-ink-muted">{rankLabel[t.taxon.rank]}</span></span>
                          <span className="chip shrink-0">{taxonRoleLabel[t.role]}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {a.localities.length > 0 && (
                  <div className="mt-6">
                    <MapView points={mapData.points} lines={mapData.lines} height={360} />
                    <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
                      <table className="w-full text-sm">
                        <thead className="bg-paper-warm text-left"><tr><th className="px-4 py-2">Localidad</th><th className="px-4 py-2">Coordenadas (WGS84)</th><th className="px-4 py-2">Altitud</th></tr></thead>
                        <tbody className="divide-y divide-line">
                          {a.localities.map((l) => (
                            <tr key={l.id}>
                              <td className="px-4 py-2"><Link href={`/mapa/localidades/${l.id}`} className="link">{l.name}</Link><span className="block text-xs text-ink-muted">{l.region}, {l.country}</span></td>
                              <td className="px-4 py-2 font-mono text-xs">{formatCoord(l.latitude, l.longitude)}</td>
                              <td className="px-4 py-2 tabular-nums">{l.elevationM ? `${l.elevationM} m` : "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            )}

            {a.supplementary.length > 0 && (
              <section id="suplementario" className="mt-12 scroll-mt-28">
                <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Material suplementario</h2>
                <ul className="mt-4 divide-y divide-line rounded-lg border border-line bg-white">
                  {a.supplementary.map((s) => (
                    <li key={s.id} className="flex items-start justify-between gap-4 p-4 text-sm">
                      <div><p className="font-medium">{s.label}</p><p className="text-ink-muted">{s.description}</p></div>
                      {s.fileId ? <a className="btn-secondary btn-sm" href={`/api/files/${s.fileId}`}>{s.format}</a> : s.url ? <a className="btn-secondary btn-sm" href={s.url} rel="noopener">{s.format}</a> : <span className="chip shrink-0">{s.format} · DEMO</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section id="declaraciones" className="mt-12 scroll-mt-28 space-y-5 text-[14.5px] leading-relaxed">
              <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Declaraciones</h2>
              {[["Financiación", a.funding], ["Conflictos de interés", a.conflicts], ["Contribuciones de autoría (CRediT)", a.contributions], ["Disponibilidad de datos", a.dataAvailability], ["Agradecimientos", a.acknowledgements]].filter(([, v]) => v).map(([t, v]) => (
                <div key={t as string}><h3 className="font-sans text-sm font-semibold text-ink">{t as string}</h3><p className="mt-1 text-ink-soft">{v as string}</p></div>
              ))}
              {a.authors.some((x) => strList(x.creditRoles).length > 0) && (
                <ul className="space-y-1 text-ink-soft">
                  {a.authors.map((x) => {
                    const roles = strList(x.creditRoles);
                    return roles.length > 0 ? (
                      <li key={x.authorId}><span className="font-medium">{x.author.givenName} {x.author.familyName}:</span> {roles.join(", ")}</li>
                    ) : null;
                  })}
                </ul>
              )}
            </section>

            {a.references.length > 0 && (
              <section id="referencias" className="mt-12 scroll-mt-28">
                <h2 className="border-b border-line pb-2 font-sans text-[1.15rem] font-semibold text-ink">Referencias</h2>
                <ol className="mt-4 space-y-3 text-[14.5px] leading-relaxed">
                  {a.references.map((r) => (
                    <li key={r.id} className="pl-6 -indent-6 font-serif text-ink-soft">
                      {inline(r.text)}{" "}
                      {r.doi && <a href={`https://doi.org/${r.doi}`} className="whitespace-nowrap font-sans text-xs text-forest-700 hover:underline" rel="noopener">doi:{r.doi}</a>}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          {/* Barra lateral */}
          <aside className="reader-aside space-y-6 lg:sticky lg:top-24 lg:self-start" aria-label="Información del artículo">
            <div className="border-t-2 border-ink pt-4 text-sm">
              <h2 className="mb-3 font-sans text-[13px] font-semibold text-ink">Publicado en</h2>
              {a.issue ? (
                <Link href={`/numeros/${a.issue.volume.number}/${a.issue.number}`} className="font-serif text-base hover:text-forest-700">
                  <em>Humboldtiana</em>, Vol. {a.issue.volume.number}, Núm. {a.issue.number} ({a.issue.year}){pr && `: ${pr}`}
                </Link>
              ) : <p>Publicación en línea</p>}
              {a.doi && <div className="mt-3 break-all"><DoiLink doi={a.doi} isExample={a.doiIsExample} /></div>}
              <div className="mt-4 border-t border-line pt-4">
                <p className="flex items-center gap-1.5 font-medium text-forest-700"><Unlock className="h-4 w-4" />Acceso abierto</p>
                <p className="mt-1 text-xs text-ink-muted">© Los autores. Distribuido bajo <a className="link" href={site.license.url} rel="license noopener">{site.license.name}</a>.</p>
              </div>
              <div className="mt-4 flex gap-6 border-t border-line pt-4 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{a.views} vistas</span>
                <span className="inline-flex items-center gap-1"><Download className="h-3.5 w-3.5" />{a.downloads} descargas</span>
              </div>
            </div>
            <div className="border-t-2 border-ink pt-4 text-sm">
              <h2 className="mb-3 font-sans text-[13px] font-semibold text-ink">Áreas</h2>
              <ul className="flex flex-wrap gap-1.5">{disciplines.map((d) => <li key={d}><Link href={`/buscar?discipline=${d}`} className="chip hover:border-forest-300">{disciplineLabel[d]}</Link></li>)}</ul>
              {regions.length > 0 && <><h2 className="mb-3 mt-5 font-sans text-[13px] font-semibold text-ink">Regiones</h2><ul className="flex flex-wrap gap-1.5">{regions.map((r) => <li key={r}><Link href={`/buscar?region=${encodeURIComponent(r)}`} className="chip hover:border-forest-300">{r}</Link></li>)}</ul></>}
            </div>
            <div className="border-t-2 border-ink pt-4 text-sm">
              <h2 className="mb-3 font-sans text-[13px] font-semibold text-ink">{t.metadataExport}</h2>
              <ul className="space-y-2">
                <li><a className="link inline-flex items-center gap-2" href={`/api/articles/${a.id}/cite?format=bibtex`}><FileCode className="h-4 w-4" />BibTeX</a></li>
                <li><a className="link inline-flex items-center gap-2" href={`/api/articles/${a.id}/cite?format=ris`}><FileCode className="h-4 w-4" />RIS (Zotero, Mendeley, EndNote)</a></li>
                <li><a className="link inline-flex items-center gap-2" href={`/api/articles/${a.id}/jats`}><FileCode className="h-4 w-4" />JATS XML 1.3 (SciELO / PubMed)</a></li>
                <li><a className="link inline-flex items-center gap-2" href={`/api/articles/${a.id}/crossref`}><Database className="h-4 w-4" />Crossref XML</a></li>
                <li><a className="link inline-flex items-center gap-2" href={`/api/oai?verb=GetRecord&metadataPrefix=oai_dc&identifier=${encodeURIComponent(`oai:${oaiHost}:article/${a.id}`)}`}><Database className="h-4 w-4" />Dublin Core (OAI-PMH)</a></li>
                {a.records.length > 0 && (
                  <li><a className="link inline-flex items-center gap-2" href={`/api/articles/${a.id}/dwc`}><Database className="h-4 w-4" />Darwin Core CSV ({a.records.length} reg.)</a></li>
                )}
              </ul>
            </div>
          </aside>
        </div>

        {/* Artículos relacionados */}
        {related.length > 0 && (
          <section className="border-t border-line bg-paper-warm/60 py-12 no-print" aria-labelledby="relacionados">
            <div className="container">
              <div className="rule-heading mb-6">
                <h2 id="relacionados" className="font-serif text-[1.5rem] font-semibold">{t.relatedArticles}</h2>
                <Link href="/articulos" className="text-[13.5px] font-medium text-forest-700 hover:underline">{t.exploreArchive}</Link>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                {related.map((r) => <ArticleCard key={r.id} article={r} variant="compact" boxed />)}
              </div>
            </div>
          </section>
        )}
      </article>

      {/* Barra de acciones móvil */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur sm:hidden no-print">
        <div className="flex gap-2"><Actions compact /></div>
      </div>
    </>
  );
}
