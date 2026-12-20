import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/api";
import { absoluteUrl, articleUrl } from "@/lib/articles";
import { stripInline } from "@/lib/rich-text";

type Ctx = { params: Promise<{ id: string }> };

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

/** GET /api/articles/:id/dwc — Exportación Darwin Core (CSV) de los registros del artículo para GBIF. */
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const a = await prisma.article.findFirst({
    where: { OR: [{ id }, { slug: id }], status: "PUBLISHED" },
    include: {
      records: { include: { taxon: true, locality: true } },
    },
  });
  if (!a) throw new HttpError(404, "Artículo no encontrado");

  const ref = `${stripInline(a.title)} (${absoluteUrl(articleUrl(a))})`;
  const rows = [
    DWC_HEADERS.join(","),
    ...a.records.map((r) =>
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
        ref,
      ].map(csvCell).join(","),
    ),
  ];

  return new Response("\uFEFF" + rows.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${a.slug}-darwin-core.csv"`,
    },
  });
});
