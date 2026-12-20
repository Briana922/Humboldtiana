import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Download, Send, ListOrdered, Map as MapIcon, Leaf } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { articleCardInclude } from "@/lib/articles";
import { site } from "@/lib/site";
import { disciplineLabel } from "@/lib/labels";
import { formatDate } from "@/lib/format";
import { getLocale } from "@/lib/i18n-server";
import { dict } from "@/lib/i18n";
import { toMapData } from "@/server/map-points";
import { HeroIllustration } from "@/components/HeroIllustration";
import { IssueCover } from "@/components/IssueCover";
import { SearchBar } from "@/components/SearchBar";
import { ArticleCard } from "@/components/ArticleCard";
import { DemoBadge } from "@/components/DemoBadge";
import { MapView } from "@/components/map/MapView";

export const dynamic = "force-dynamic";

const featuredDisciplines = ["TAXONOMY", "SYSTEMATICS", "ZOOLOGY", "BOTANY", "MYCOLOGY", "ENTOMOLOGY", "ECOLOGY", "BIOGEOGRAPHY", "EVOLUTION", "CONSERVATION", "PALEONTOLOGY", "LIMNOLOGY"] as const;

export default async function HomePage() {
  const [featured, currentIssue, counts, kingdoms, localities, locale] = await Promise.all([
    prisma.article.findMany({ where: { status: "PUBLISHED" }, include: articleCardInclude, orderBy: [{ publishedAt: "desc" }, { orderInIssue: "asc" }], take: 6 }),
    prisma.issue.findFirst({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      include: { volume: true, articles: { where: { status: "PUBLISHED" }, include: articleCardInclude, orderBy: { orderInIssue: "asc" } } },
    }),
    Promise.all([
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.taxon.count(),
      prisma.locality.count(),
      prisma.locality.findMany({ distinct: ["country"], select: { country: true } }),
    ]),
    prisma.taxon.findMany({ where: { parentId: null }, select: { id: true, scientificName: true, commonName: true, imageUrl: true }, orderBy: { scientificName: "asc" } }),
    prisma.locality.findMany({
      where: { OR: [{ article: { status: "PUBLISHED" } }, { articleId: null }] },
      include: { article: { select: { slug: true, title: true } }, records: { include: { taxon: { select: { id: true, scientificName: true } } } } },
    }),
    getLocale(),
  ]);

  const t = dict[locale];
  const [nArticles, nTaxa, nLocalities, countries] = counts;
  const [lead, ...rest] = featured;
  const mapData = toMapData(localities);

  const periodicalLd = {
    "@context": "https://schema.org",
    "@type": "Periodical",
    name: site.name,
    alternateName: site.subtitle,
    url: site.url,
    inLanguage: site.language,
    isAccessibleForFree: true,
    license: site.license.url,
    publisher: { "@type": "Organization", name: site.publisher },
    ...(site.eissn ? { issn: site.eissn } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(periodicalLd).replace(/</g, "\\u003c") }} />

      {/* HERO */}
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden />
        <div className="container relative grid grid-cols-1 gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-soft/40 bg-white/5 px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-gold-soft">
              <Leaf className="h-3.5 w-3.5" aria-hidden />{t.hero.badge}
            </p>
            <h1 className="mt-6 font-serif text-[2.3rem] font-semibold leading-[1.02] tracking-[0.05em] !text-white min-[400px]:text-[2.8rem] sm:text-[3.8rem] lg:text-[4.4rem]">HUMBOLDTIANA</h1>
            <p className="mt-5 max-w-xl font-serif text-[1.25rem] leading-snug text-white/85 md:text-[1.5rem]">{t.hero.subtitle}</p>
            <p className="mt-5 max-w-xl border-l-[3px] border-gold pl-4 font-serif text-[1.08rem] italic leading-relaxed text-white/65">{t.hero.tagline}</p>

            <div className="mt-8">
              <SearchBar variant="hero" placeholder={t.top.heroSearchPlaceholder} />
            </div>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-white/70">
              <Link href="/buscar" className="hover:text-white hover:underline">{t.top.advancedSearch}</Link>
              <Link href="/biodiversidad" className="hover:text-white hover:underline">{t.top.biodiversity}</Link>
              <Link href="/mapa" className="hover:text-white hover:underline">{t.top.map}</Link>
            </p>
          </div>

          <figure>
            <div className="relative rounded-3xl border border-white/15 bg-white/5 p-2.5 shadow-2xl shadow-black/30 backdrop-blur-sm">
              <HeroIllustration className="h-auto w-full rounded-2xl" />
            </div>
            <figcaption className="mt-3 text-[12.5px] leading-snug text-white/60">
              <span className="font-semibold text-gold-soft">{t.hero.plateCaption}</span> {t.hero.plateDesc}
            </figcaption>
          </figure>
        </div>

        {/* Cifras */}
        <div className="relative border-t border-white/10 bg-black/20">
          <dl className="container grid grid-cols-2 divide-white/10 py-6 sm:grid-cols-4 sm:divide-x">
            {[
              [nArticles, t.hero.statArticles],
              [nTaxa, t.hero.statTaxa],
              [nLocalities, t.hero.statLocalities],
              [countries.length, t.hero.statCountries],
            ].map(([n, l]) => (
              <div key={String(l)} className="px-1 py-2 sm:px-6 sm:first:pl-0">
                <dt className="sr-only">{l}</dt>
                <dd><span className="block font-serif text-[2.2rem] font-semibold leading-none text-gold-soft">{n}</span><span className="mt-1.5 block text-[12.5px] leading-tight text-white/65">{l}</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Aviso DEMO */}
      <div className="border-b border-[#efd2c9] bg-[#fdf5f2]">
        <p className="container py-2.5 text-[13px] text-[#7d2a1f]">
          <DemoBadge /> <span className="ml-2">{t.home.demoNotice}</span>
        </p>
      </div>

      {/* INVESTIGACIÓN RECIENTE + BARRA LATERAL */}
      <div className="container grid grid-cols-1 gap-12 py-14 md:py-16 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_350px] xl:gap-14">
        <section aria-labelledby="recientes">
          <div className="rule-heading mb-6">
            <h2 id="recientes" className="font-serif text-[1.8rem] font-semibold">{t.home.recentResearch}</h2>
            <Link href="/articulos" className="shrink-0 text-[13.5px] font-medium text-forest-700 hover:underline">{t.home.viewAll} <ArrowRight className="inline h-3.5 w-3.5" /></Link>
          </div>
          {lead && <div className="mb-5"><ArticleCard article={lead} boxed /></div>}
          <div className="grid gap-5 md:grid-cols-2">
            {rest.map((a) => <ArticleCard key={a.id} article={a} variant="compact" boxed />)}
          </div>
        </section>

        <aside className="space-y-8" aria-label="Información de la revista">
          {currentIssue && (
            <section aria-labelledby="numero-actual" className="card overflow-hidden">
              <Link href={`/numeros/${currentIssue.volume.number}/${currentIssue.number}`} className="group block bg-forest-900 p-6 transition-opacity hover:opacity-95">
                <div className="mx-auto w-[78%]">
                  <IssueCover
                    coverImage={currentIssue.coverImage}
                    volume={currentIssue.volume.number}
                    number={currentIssue.number}
                    year={currentIssue.year}
                    title={currentIssue.title}
                    isDemo={currentIssue.isDemo}
                    compact
                  />
                </div>
              </Link>
              <div className="p-5">
                <p className="eyebrow">{t.home.currentIssue}</p>
                <h2 id="numero-actual" className="mt-1.5 font-serif text-[1.2rem] font-semibold leading-snug">Vol. {currentIssue.volume.number} · Núm. {currentIssue.number} · {currentIssue.year}</h2>
                {currentIssue.title && <p className="font-serif italic text-ink-soft">{currentIssue.title}</p>}
                <p className="meta mt-1.5">{formatDate(currentIssue.publishedAt)} · {currentIssue.articles.length} {locale === "en" ? "articles" : "artículos"} {currentIssue.isDemo && <DemoBadge />}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link href={`/numeros/${currentIssue.volume.number}/${currentIssue.number}`} className="btn-secondary btn-sm"><ListOrdered className="h-3.5 w-3.5" />{t.home.contents}</Link>
                  <a href={`/api/issues/${currentIssue.id}/pdf`} className="btn-secondary btn-sm"><Download className="h-3.5 w-3.5" />{t.home.fullPdf}</a>
                </div>
                <Link href="/numeros" className="mt-4 inline-block text-[13px] font-medium text-forest-700 hover:underline">{t.home.issueArchive}</Link>
              </div>
            </section>
          )}

          <section aria-labelledby="autores-h" className="rounded-2xl bg-gradient-to-br from-gold-faint to-paper-warm p-6 ring-1 ring-gold/25">
            <h2 id="autores-h" className="font-serif text-[1.25rem] font-semibold">{t.home.publishHeading}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">{t.home.publishDesc}</p>
            <Link href="/envio#formulario" className="btn-primary mt-5 w-full"><Send className="h-4 w-4" />{t.top.submit}</Link>
            <ul className="mt-5 space-y-2 text-[13.5px]">
              <li><Link href="/envio" className="text-forest-700 hover:underline">{t.home.authorGuidelines}</Link></li>
              <li><Link href="/politicas/revision-por-pares" className="text-forest-700 hover:underline">{t.home.peerReviewPolicy}</Link></li>
              <li><Link href="/politicas" className="text-forest-700 hover:underline">{t.home.editorialPolicies}</Link></li>
              <li><Link href="/sobre" className="text-forest-700 hover:underline">{t.home.aboutJournal}</Link></li>
            </ul>
          </section>

          <ul className="flex flex-wrap gap-2" aria-label="Características de la revista">
            {["Open Access", "CC BY 4.0", "Double-blind", "Zero APC", "ES · PT · EN", "JATS · OAI-PMH · DwC"].map((tag) => <li key={tag} className="chip bg-white">{tag}</li>)}
          </ul>
        </aside>
      </div>

      {/* EXPLORAR: ÁRBOL TAXONÓMICO + MAPA INTERACTIVO EN VIVO */}
      <section className="border-y border-line bg-paper-warm" aria-label="Explorar la biodiversidad publicada">
        <div className="container grid grid-cols-1 gap-8 py-14 md:py-16 lg:grid-cols-2">
          <div className="card flex flex-col p-6 sm:p-8">
            <p className="eyebrow">{t.home.taxonomicExplorer}</p>
            <h2 className="mt-2 font-serif text-[1.7rem] font-semibold">{t.home.publishedBiodiversity}</h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-muted">{t.home.biodiversityDesc}</p>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {kingdoms.map((k) => (
                <li key={k.id}>
                  <Link href={`/biodiversidad/${k.id}`} className="group block h-full rounded-xl border border-line bg-paper p-3 text-center transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:bg-forest-50 hover:shadow-md">
                    {k.imageUrl && <Image src={k.imageUrl} alt="" width={400} height={300} className="mb-2 h-24 w-full rounded-lg object-cover" />}
                    <span className="block font-serif italic text-ink group-hover:text-forest-800">{k.scientificName}</span>
                    <span className="text-xs text-ink-muted">{k.commonName}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/biodiversidad" className="btn-primary">{t.home.openExplorer} <ArrowRight className="h-3.5 w-3.5" /></Link>
              <a href="/api/biodiversidad/dwc" className="btn-secondary">Darwin Core CSV</a>
            </div>
          </div>

          <div className="hero-bg relative flex flex-col overflow-hidden rounded-2xl p-6 text-white sm:p-8">
            <p className="eyebrow !text-gold-soft">{t.home.fieldCartography}</p>
            <h2 className="mt-2 font-serif text-[1.7rem] font-semibold !text-white">{t.home.explorationMap}</h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/75">{t.home.mapDesc}</p>
            <div className="mt-5 overflow-hidden rounded-xl bg-paper text-ink ring-1 ring-white/20">
              <MapView points={mapData.points} lines={mapData.lines} height={270} showLegend={false} />
            </div>
            <Link href="/mapa" className="btn mt-5 self-start bg-gold-soft text-forest-900 hover:bg-gold-faint">
              <MapIcon className="h-4 w-4" />{t.home.openFullMap} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ÁREAS */}
      <section className="container py-14 md:py-16" aria-labelledby="areas">
        <div className="rule-heading mb-7">
          <h2 id="areas" className="font-serif text-[1.8rem] font-semibold">{t.home.thematicAreas}</h2>
          <Link href="/revista" className="shrink-0 text-[13.5px] font-medium text-forest-700 hover:underline">{t.home.scopeAndTypes}</Link>
        </div>
        <ul className="flex flex-wrap gap-3">
          {featuredDisciplines.map((d) => (
            <li key={d}>
              <Link href={`/buscar?discipline=${d}`} className="group inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-2.5 text-[15px] text-ink-soft transition-all hover:-translate-y-0.5 hover:border-forest-600 hover:bg-forest-700 hover:text-white hover:shadow-md">
                {disciplineLabel[d]}<ArrowRight className="h-3.5 w-3.5 text-ink-faint transition-colors group-hover:text-gold-soft" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-3xl font-serif text-[1.1rem] leading-relaxed text-ink-muted">{t.home.focusNote}</p>
      </section>
    </>
  );
}
