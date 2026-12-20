import { prisma } from "@/lib/prisma";
import { site } from "@/lib/site";
import { absoluteUrl } from "@/lib/articles";
import { stripInline } from "@/lib/rich-text";
import { articleTypeEn } from "@/lib/labels";
import { strList } from "@/lib/json";
import type { ArticleType } from "@prisma/client";

/**
 * Proveedor de datos OAI-PMH 2.0 (formato oai_dc) con soporte para:
 * Identify, ListMetadataFormats, ListSets, ListIdentifiers, ListRecords, GetRecord,
 * filtrado por `set` (`type:<tipo>`) y paginación mediante `resumptionToken`.
 */
const PAGE_SIZE = 20;
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const host = () => new URL(site.url).host;
const oaiId = (id: string) => `oai:${host()}:article/${id}`;

function wrap(verb: string, params: URLSearchParams, inner: string) {
  const attrs = [...params.entries()].map(([k, v]) => ` ${k}="${x(v)}"`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/ http://www.openarchives.org/OAI/2.0/OAI-PMH.xsd">
  <responseDate>${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</responseDate>
  <request${verb ? attrs : ""}>${absoluteUrl("/api/oai")}</request>
  ${inner}
</OAI-PMH>`;
}
const error = (code: string, msg: string) => `<error code="${code}">${x(msg)}</error>`;

type Rec = Awaited<ReturnType<typeof load>>[number];
async function load(where: object = {}, skip = 0, take?: number) {
  return prisma.article.findMany({
    where: { status: "PUBLISHED", ...where },
    include: { authors: { include: { author: true }, orderBy: { order: "asc" } }, issue: { include: { volume: true } } },
    orderBy: { updatedAt: "asc" },
    skip,
    take,
  });
}

const header = (a: Rec) => `<header><identifier>${oaiId(a.id)}</identifier><datestamp>${a.updatedAt.toISOString().slice(0, 10)}</datestamp><setSpec>type:${a.type.toLowerCase()}</setSpec></header>`;
const record = (a: Rec) => `<record>${header(a)}<metadata>
  <oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/" xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${x(stripInline(a.title))}</dc:title>
    ${a.authors.map((au) => `<dc:creator>${x(`${au.author.familyName}, ${au.author.givenName}`)}</dc:creator>`).join("")}
    ${strList(a.keywords).map((k) => `<dc:subject>${x(k)}</dc:subject>`).join("")}
    <dc:description>${x(stripInline(a.abstract))}</dc:description>
    <dc:publisher>${x(site.publisher)}</dc:publisher>
    <dc:date>${a.publishedAt?.toISOString().slice(0, 10) ?? ""}</dc:date>
    <dc:type>info:eu-repo/semantics/article</dc:type>
    <dc:type>${articleTypeEn[a.type]}</dc:type>
    <dc:format>application/pdf</dc:format>
    <dc:identifier>${absoluteUrl(`/articulos/${a.slug}`)}</dc:identifier>
    ${a.doi ? `<dc:identifier>doi:${x(a.doi)}${a.doiIsExample ? " (ejemplo)" : ""}</dc:identifier>` : ""}
    <dc:source>Humboldtiana${a.issue ? `; Vol. ${a.issue.volume.number} Núm. ${a.issue.number} (${a.issue.year})` : ""}</dc:source>
    <dc:language>${a.language}</dc:language>
    <dc:rights>info:eu-repo/semantics/openAccess</dc:rights>
    <dc:rights>${site.license.url}</dc:rights>
  </oai_dc:dc></metadata></record>`;

function parseSet(setParam: string | null): ArticleType | null | "invalid" {
  if (!setParam) return null;
  if (!setParam.startsWith("type:")) return "invalid";
  const key = setParam.slice(5).toUpperCase() as ArticleType;
  return key in articleTypeEn ? key : "invalid";
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const verb = params.get("verb") ?? "";
  let inner: string;
  const resumptionToken = params.get("resumptionToken");

  switch (verb) {
    case "Identify":
      inner = `<Identify><repositoryName>HUMBOLDTIANA — ${x(site.subtitle)}</repositoryName><baseURL>${absoluteUrl("/api/oai")}</baseURL><protocolVersion>2.0</protocolVersion><adminEmail>${site.contactEmail}</adminEmail><earliestDatestamp>2020-01-01</earliestDatestamp><deletedRecord>persistent</deletedRecord><granularity>YYYY-MM-DD</granularity></Identify>`;
      break;
    case "ListMetadataFormats":
      inner = `<ListMetadataFormats><metadataFormat><metadataPrefix>oai_dc</metadataPrefix><schema>http://www.openarchives.org/OAI/2.0/oai_dc.xsd</schema><metadataNamespace>http://www.openarchives.org/OAI/2.0/oai_dc/</metadataNamespace></metadataFormat></ListMetadataFormats>`;
      break;
    case "ListSets":
      inner = `<ListSets>${Object.entries(articleTypeEn).map(([k, v]) => `<set><setSpec>type:${k.toLowerCase()}</setSpec><setName>${v}</setName></set>`).join("")}</ListSets>`;
      break;
    case "ListIdentifiers":
    case "ListRecords": {
      let prefix = params.get("metadataPrefix");
      let from = params.get("from");
      let until = params.get("until");
      let setParam = params.get("set");
      let cursor = 0;

      if (resumptionToken) {
        try {
          const decoded = JSON.parse(Buffer.from(resumptionToken, "base64url").toString("utf8")) as {
            cursor: number; prefix: string; from?: string | null; until?: string | null; set?: string | null;
          };
          cursor = Math.max(0, Number(decoded.cursor) || 0);
          prefix = decoded.prefix;
          from = decoded.from ?? null;
          until = decoded.until ?? null;
          setParam = decoded.set ?? null;
        } catch {
          inner = error("badResumptionToken", "Token de paginación no válido");
          break;
        }
      }

      if (prefix !== "oai_dc") { inner = error("cannotDisseminateFormat", "Solo se admite oai_dc"); break; }
      const parsedSet = parseSet(setParam);
      if (parsedSet === "invalid") { inner = error("badArgument", "Conjunto (set) desconocido"); break; }

      const where = {
        ...(parsedSet ? { type: parsedSet } : {}),
        ...(from || until ? {
          updatedAt: {
            ...(from ? { gte: new Date(from) } : {}),
            ...(until ? { lte: new Date(`${until}T23:59:59Z`) } : {}),
          },
        } : {}),
      };
      const [total, items] = await Promise.all([
        prisma.article.count({ where: { status: "PUBLISHED", ...where } }),
        load(where, cursor, PAGE_SIZE),
      ]);
      if (!items.length) { inner = error("noRecordsMatch", "Sin registros"); break; }

      const nextCursor = cursor + items.length;
      const tokenXml = nextCursor < total
        ? `<resumptionToken completeListSize="${total}" cursor="${cursor}">${Buffer.from(JSON.stringify({ cursor: nextCursor, prefix, from, until, set: setParam })).toString("base64url")}</resumptionToken>`
        : cursor > 0
          ? `<resumptionToken completeListSize="${total}" cursor="${cursor}"/>`
          : "";
      inner = `<${verb}>${items.map(verb === "ListRecords" ? record : header).join("")}${tokenXml}</${verb}>`;
      break;
    }
    case "GetRecord": {
      const prefix = params.get("metadataPrefix");
      const id = params.get("identifier")?.split("/").pop();
      if (prefix !== "oai_dc") { inner = error("cannotDisseminateFormat", "Solo se admite oai_dc"); break; }
      const [a] = id ? await load({ id }) : [];
      inner = a ? `<GetRecord>${record(a)}</GetRecord>` : error("idDoesNotExist", "Identificador desconocido");
      break;
    }
    default:
      inner = error("badVerb", "Verbo OAI-PMH no válido");
  }
  return new Response(wrap(verb, params, inner), { headers: { "Content-Type": "text/xml; charset=utf-8" } });
}
