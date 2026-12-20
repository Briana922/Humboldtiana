import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/api";
import { absoluteUrl, articleFullInclude, articleUrl } from "@/lib/articles";
import { stripInline } from "@/lib/rich-text";
import { site } from "@/lib/site";
import { strList } from "@/lib/json";
import { articleTypeEn } from "@/lib/labels";

type Ctx = { params: Promise<{ id: string }> };
type Section = { id: string; title: string; content: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function xmlDate(tag: string, d?: Date | null, attr = "") {
  if (!d) return "";
  return `<${tag}${attr}><day>${String(d.getUTCDate()).padStart(2, "0")}</day><month>${String(d.getUTCMonth() + 1).padStart(2, "0")}</month><year>${d.getUTCFullYear()}</year></${tag}>`;
}

/**
 * GET /api/articles/:id/jats — Exportación en formato JATS XML 1.3 (SciELO / Redalyc / PubMed Central).
 */
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const a = await prisma.article.findFirst({ where: { OR: [{ id }, { slug: id }], status: "PUBLISHED" }, include: articleFullInclude });
  if (!a) throw new HttpError(404, "Artículo no encontrado");

  const sections = (a.body as unknown as Section[]) ?? [];
  const keywords = strList(a.keywords);
  const keywordsEn = strList(a.keywordsEn);
  const affiliations = Array.from(new Set(a.authors.map((x) => x.affiliation ?? x.author.affiliation).filter(Boolean))) as string[];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE article PUBLIC "-//NLM//DTD JATS (Z39.96) Journal Publishing DTD v1.3 20210610//EN" "https://jats.nlm.nih.gov/publishing/1.3/JATS-journalpublishing1-3.dtd">
<article xmlns:xlink="http://www.w3.org/1999/xlink" article-type="${esc(articleTypeEn[a.type].toLowerCase().replace(/\s+/g, "-"))}" xml:lang="${esc(a.language)}">
  <front>
    <journal-meta>
      <journal-id journal-id-type="publisher-id">humboldtiana</journal-id>
      <journal-title-group>
        <journal-title>${esc(site.name)}</journal-title>
        <abbrev-journal-title>${esc(site.abbreviation)}</abbrev-journal-title>
      </journal-title-group>
      ${site.eissn ? `<issn pub-type="epub">${esc(site.eissn)}</issn>` : ""}
      <publisher><publisher-name>${esc(site.publisher)}</publisher-name></publisher>
    </journal-meta>
    <article-meta>
      ${a.doi ? `<article-id pub-id-type="doi">${esc(a.doi)}</article-id>` : ""}
      <article-id pub-id-type="publisher-id">${esc(a.id)}</article-id>
      <article-categories>
        <subj-group subj-group-type="heading"><subject>${esc(articleTypeEn[a.type])}</subject></subj-group>
      </article-categories>
      <title-group>
        <article-title>${esc(stripInline(a.title))}</article-title>
        ${a.titleEn ? `<trans-title-group xml:lang="en"><trans-title>${esc(stripInline(a.titleEn))}</trans-title></trans-title-group>` : ""}
      </title-group>
      <contrib-group>
        ${a.authors.map((x) => {
          const aff = x.affiliation ?? x.author.affiliation;
          const affIdx = aff ? affiliations.indexOf(aff) + 1 : 0;
          const credits = strList(x.creditRoles);
          return `<contrib contrib-type="author"${x.isCorresponding ? ' corresp="yes"' : ""}>
          ${x.author.orcid ? `<contrib-id contrib-id-type="orcid">https://orcid.org/${esc(x.author.orcid)}</contrib-id>` : ""}
          <name><surname>${esc(x.author.familyName)}</surname><given-names>${esc(x.author.givenName)}</given-names></name>
          ${affIdx ? `<xref ref-type="aff" rid="aff-${affIdx}"/>` : ""}
          ${credits.map((r) => `<role>${esc(r)}</role>`).join("")}
        </contrib>`;
        }).join("\n        ")}
        ${affiliations.map((af, i) => `<aff id="aff-${i + 1}"><label>${i + 1}</label>${esc(af)}</aff>`).join("\n        ")}
      </contrib-group>
      ${xmlDate("pub-date", a.publishedAt ?? a.createdAt, ' date-type="pub" publication-format="electronic"')}
      ${a.issue ? `<volume>${a.issue.volume.number}</volume><issue>${a.issue.number}</issue>` : ""}
      ${a.firstPage ? `<fpage>${a.firstPage}</fpage>` : ""}
      ${a.lastPage ? `<lpage>${a.lastPage}</lpage>` : ""}
      <history>
        ${xmlDate("date", a.receivedAt, ' date-type="received"')}
        ${xmlDate("date", a.revisedAt, ' date-type="rev-recd"')}
        ${xmlDate("date", a.acceptedAt, ' date-type="accepted"')}
      </history>
      <permissions>
        <copyright-statement>© Los autores</copyright-statement>
        <copyright-year>${(a.publishedAt ?? a.createdAt).getUTCFullYear()}</copyright-year>
        <license license-type="open-access" xlink:href="${esc(site.license.url)}">
          <license-p>${esc(site.license.name)}</license-p>
        </license>
      </permissions>
      <self-uri xlink:href="${esc(absoluteUrl(articleUrl(a)))}"/>
      <abstract><p>${esc(stripInline(a.abstract))}</p></abstract>
      ${a.abstractEn ? `<trans-abstract xml:lang="en"><p>${esc(stripInline(a.abstractEn))}</p></trans-abstract>` : ""}
      ${keywords.length ? `<kwd-group xml:lang="es">${keywords.map((k) => `<kwd>${esc(k)}</kwd>`).join("")}</kwd-group>` : ""}
      ${keywordsEn.length ? `<kwd-group xml:lang="en">${keywordsEn.map((k) => `<kwd>${esc(k)}</kwd>`).join("")}</kwd-group>` : ""}
      ${a.funding ? `<funding-group><funding-statement>${esc(a.funding)}</funding-statement></funding-group>` : ""}
    </article-meta>
  </front>
  <body>
    ${sections.map((s) => `<sec id="${esc(s.id)}">
      <title>${esc(s.title)}</title>
      ${s.content.split(/\n{2,}/).filter((p) => p.trim()).map((p) => `<p>${esc(stripInline(p.trim()))}</p>`).join("\n      ")}
    </sec>`).join("\n    ")}
    ${a.figures.map((f, i) => `<fig id="fig-${i + 1}">
      <label>${esc(f.label)}</label>
      <caption><p>${esc(stripInline(f.caption))}</p></caption>
      <graphic xlink:href="${esc(absoluteUrl(f.imageUrl))}"/>
    </fig>`).join("\n    ")}
    ${a.tables.map((t, i) => `<table-wrap id="tab-${i + 1}">
      <label>${esc(t.label)}</label>
      <caption><p>${esc(stripInline(t.caption))}</p></caption>
      <table>
        <thead><tr>${(t.columns as string[]).map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
        <tbody>${(t.rows as string[][]).map((r) => `<tr>${r.map((c) => `<td>${esc(String(c))}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </table-wrap>`).join("\n    ")}
  </body>
  <back>
    ${a.acknowledgements ? `<ack><p>${esc(a.acknowledgements)}</p></ack>` : ""}
    ${a.references.length ? `<ref-list>
      <title>Referencias</title>
      ${a.references.map((r, i) => `<ref id="ref-${i + 1}"><mixed-citation>${esc(stripInline(r.text))}${r.doi ? ` <pub-id pub-id-type="doi">${esc(r.doi)}</pub-id>` : ""}</mixed-citation></ref>`).join("\n      ")}
    </ref-list>` : ""}
  </back>
</article>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Disposition": `inline; filename="${a.slug}.jats.xml"`,
    },
  });
});
