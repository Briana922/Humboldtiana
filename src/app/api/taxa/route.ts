import { z } from "zod";
import type { TaxonRank } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";
import { normalizeForSearch } from "@/lib/format";
import { rankLabel } from "@/lib/labels";

/** GET /api/taxa?parent=<id>|root&q=  — navegación del árbol o búsqueda por nombre. */
export const GET = handler(async (req: Request) => {
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q")?.trim();
  const parent = sp.get("parent");
  const select = { id: true, scientificName: true, authorship: true, rank: true, commonName: true, isDemo: true, parentId: true, _count: { select: { children: true, articles: true, records: true } } };
  if (q) {
    const norm = normalizeForSearch(q);
    const all = await prisma.taxon.findMany({ select, orderBy: { scientificName: "asc" } });
    return json(all.filter((t) => normalizeForSearch(`${t.scientificName} ${t.commonName ?? ""}`).includes(norm)).slice(0, 200));
  }
  const taxa = await prisma.taxon.findMany({
    where: { parentId: parent && parent !== "root" ? parent : null },
    select,
    orderBy: { scientificName: "asc" },
    take: 200,
  });
  return json(taxa);
});

const createTaxonSchema = z.object({
  scientificName: z.string().trim().min(2).max(200),
  rank: z.string().refine((r) => r in rankLabel, "Rango taxonómico no válido"),
  authorship: z.string().trim().max(200).optional(),
  commonName: z.string().trim().max(200).optional(),
  parentId: z.string().nullable().optional(),
  distribution: z.string().trim().max(500).optional(),
  description: z.string().trim().max(2000).optional(),
  imageUrl: z.string().trim().max(500).optional(),
});

/** POST /api/taxa — crear un nuevo taxón en el árbol taxonómico (editor en jefe). */
export const POST = handler(async (req: Request) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const data = createTaxonSchema.parse(await req.json());
  const exists = await prisma.taxon.findUnique({
    where: { scientificName_rank: { scientificName: data.scientificName, rank: data.rank as TaxonRank } },
  });
  if (exists) throw new HttpError(409, "Ya existe un taxón con ese nombre científico y rango");
  const created = await prisma.taxon.create({
    data: {
      scientificName: data.scientificName,
      rank: data.rank as TaxonRank,
      authorship: data.authorship || null,
      commonName: data.commonName || null,
      parentId: data.parentId || null,
      distribution: data.distribution || null,
      description: data.description || null,
      imageUrl: data.imageUrl || null,
      isDemo: false,
    },
  });
  return json(created, 201);
});
