import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/api";
import { articleFullInclude, absoluteUrl } from "@/lib/articles";
import { site } from "@/lib/site";
import { stripInline } from "@/lib/rich-text";

type Ctx = { params: Promise<{ id: string }> };
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * XML de depósito Crossref (esquema 5.3.1) listo para enviar cuando la revista
 * disponga de un prefijo DOI. Mientras el DOI sea de ejemplo, el XML se marca como tal.
 */
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const a = await prisma.article.findFirst({ where: { OR: [{ id }, { slug: id }], status: "PUBLISHED" }, include: articleFullInclude });
  if (!a || !a.doi) throw new HttpError(404, "Artículo sin DOI");
  const pub = a.publishedAt ?? new Date();
  const contributors = a.authors.map((au, i) => `
        <person_name sequence="${i === 0 ? "first" : "additional"}" contributor_role="author">
          <given_name>${x(au.author.givenName)}</given_name>
          <surname>${x(au.author.familyName)}</surname>${au.affiliation ? `
          <affiliations><institution><institution_name>${x(au.affiliation)}</institution_name></institution></affiliations>` : ""}${au.author.orcid && !au.author.orcid.startsWith("0000-0000") ? `
          <ORCID>https://orcid.org/${au.author.orcid}</ORCID>` : ""}
        </person_name>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
${a.doiIsExample ? "<!-- DOI DE EJEMPLO: este depósito NO debe enviarse a Crossref hasta disponer de un prefijo real. -->\n" : ""}<doi_batch version="5.3.1" xmlns="http://www.crossref.org/schema/5.3.1" xmlns:jats="http://www.ncbi.nlm.nih.gov/JATS1" xmlns:ai="http://www.crossref.org/AccessIndicators.xsd">
  <head>
    <doi_batch_id>humb-${a.id}-${Date.now()}</doi_batch_id>
    <timestamp>${Date.now()}</timestamp>
    <depositor><depositor_name>${x(site.publisher)}</depositor_name><email_address>${site.contactEmail}</email_address></depositor>
    <registrant>${x(site.publisher)}</registrant>
  </head>
  <body>
    <journal>
      <journal_metadata language="es">
        <full_title>Humboldtiana</full_title>
        <abbrev_title>Humboldtiana</abbrev_title>${site.eissn ? `\n        <issn media_type="electronic">${site.eissn}</issn>` : ""}
      </journal_metadata>
      ${a.issue ? `<journal_issue>
        <publication_date media_type="online"><year>${a.issue.year}</year></publication_date>
        <journal_volume><volume>${a.issue.volume.number}</volume></journal_volume>
        <issue>${a.issue.number}</issue>
      </journal_issue>` : ""}
      <journal_article publication_type="full_text" language="${a.language}">
        <titles><title>${x(stripInline(a.title))}</title></titles>
        <contributors>${contributors}
        </contributors>
        <jats:abstract><jats:p>${x(stripInline(a.abstract))}</jats:p></jats:abstract>
        <publication_date media_type="online">
          <month>${pub.getUTCMonth() + 1}</month><day>${pub.getUTCDate()}</day><year>${pub.getUTCFullYear()}</year>
        </publication_date>
        ${a.firstPage ? `<pages><first_page>${a.firstPage}</first_page>${a.lastPage ? `<last_page>${a.lastPage}</last_page>` : ""}</pages>` : ""}
        <ai:program name="AccessIndicators">
          <ai:free_to_read/>
          <ai:license_ref applies_to="vor">${site.license.url}</ai:license_ref>
        </ai:program>
        <doi_data>
          <doi>${x(a.doi)}</doi>
          <resource>${absoluteUrl(`/articulos/${a.slug}`)}</resource>
        </doi_data>
        <citation_list>${a.references.map((r) => `
          <citation key="ref${r.order}">${r.doi ? `<doi>${x(r.doi)}</doi>` : `<unstructured_citation>${x(stripInline(r.text))}</unstructured_citation>`}</citation>`).join("")}
        </citation_list>
      </journal_article>
    </journal>
  </body>
</doi_batch>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
});
