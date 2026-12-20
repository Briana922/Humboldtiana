import { prisma } from "@/lib/prisma";
import { handler } from "@/lib/api";
import { absoluteUrl, articleUrl } from "@/lib/articles";
import { stripInline } from "@/lib/rich-text";

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const DWC_HEADERS = [
  "occurrenceID",
  "basisOfRecord",
  "scientificName",
  "scientificNameAuthorship",
  "taxonRank",
  "eventDate",
  "recordedBy",
  "catalogNumber",
  "institutionCode",
  "individualCount",
  "country",
  "stateProvince",
  "locality",
  "decimalLatitude",
  "decimalLongitude",
  "minimumElevationInMeters",
  "geodeticDatum",
  "occurrenceRemarks",
  "associatedReferences",
];

/** GET /api/biodiversidad/dwc — Exportación Darwin Core (CSV) global de todos los registros publicados. */
export const GET = handler(async () => {
  const records = await prisma.speciesRecord.findMany({
    where: { OR: [{ articleId: null }, { article: { status: "PUBLISHED" } }] },
    include: { taxon: true, locality: true, article: { select: { slug: true, title: true } } },
    orderBy: { id: "asc" },
  });

  const rows = [
    DWC_HEADERS.join(","),
    ...records.map((r) =>
      [
        `urn:humboldtiana:occ:${r.id}`,
        r.basisOfRecord,
        r.taxon.scientificName,
        r.taxon.authorship ?? "",
        r.taxon.rank.toLowerCase(),
        r.eventDate ? r.eventDate.toISOString().slice(0, 10) : "",
        r.recordedBy ?? "",
        r.catalogNumber ?? "",
        r.institutionCode ?? "",
        r.individualCount ?? "",
        r.locality.country,
        r.locality.region ?? "",
        r.locality.name,
        r.locality.latitude,
        r.locality.longitude,
        r.locality.elevationM ?? "",
        "WGS84",
        r.remarks ?? (r.isDemo ? "DEMO" : ""),
        r.article ? `${stripInline(r.article.title)} (${absoluteUrl(articleUrl(r.article))})` : "",
      ].map(csvCell).join(","),
    ),
  ];

  return new Response("\uFEFF" + rows.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="humboldtiana-occurrences-darwin-core.csv"`,
    },
  });
});
