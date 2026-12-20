import { z } from "zod";
import type { ArticleTaxonRole, LocalityKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";
import { articleFullInclude, refreshSearchText } from "@/lib/articles";
import { getCurrentUser, hasRole } from "@/lib/auth/session";
import { isValidDoiSyntax } from "@/lib/doi";
import { disciplineLabel, localityKindLabel, taxonRoleLabel } from "@/lib/labels";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const a = await prisma.article.findFirst({ where: { OR: [{ id }, { slug: id }] }, include: articleFullInclude });
  if (!a) throw new HttpError(404, "Artículo no encontrado");
  if (a.status !== "PUBLISHED" && !hasRole(await getCurrentUser(), "EDITOR")) throw new HttpError(404, "Artículo no encontrado");
  return json(a);
});

const sectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  content: z.string(),
});

const figureSchema = z.object({
  label: z.string().min(1),
  caption: z.string().min(1),
  imageUrl: z.string().min(1),
  altText: z.string().nullable().optional(),
  credit: z.string().nullable().optional(),
});

const tableSchema = z.object({
  label: z.string().min(1),
  caption: z.string().min(1),
  columns: z.array(z.string()).min(1),
  rows: z.array(z.array(z.string())),
  notes: z.string().nullable().optional(),
});

const referenceSchema = z.object({
  text: z.string().min(3),
  doi: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
});

const articleTaxonSchema = z.object({
  taxonId: z.string().min(1),
  role: z.string().refine((r) => r in taxonRoleLabel, "Rol taxonómico no válido"),
});

const localitySchema = z.object({
  name: z.string().trim().min(2).max(200),
  kind: z.string().refine((k) => k in localityKindLabel, "Tipo de localidad no válido"),
  country: z.string().trim().min(2).max(100),
  region: z.string().trim().max(120).nullable().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  elevationM: z.number().int().min(-500).max(9000).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
});

const patchSchema = z.object({
  title: z.string().min(5).optional(),
  titleEn: z.string().nullable().optional(),
  abstract: z.string().min(20).optional(),
  abstractEn: z.string().nullable().optional(),
  keywords: z.array(z.string().min(1)).optional(),
  keywordsEn: z.array(z.string().min(1)).optional(),
  regions: z.array(z.string().min(1)).optional(),
  disciplines: z.array(z.string().refine((d) => d in disciplineLabel)).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "RETRACTED"]).optional(),
  issueId: z.string().nullable().optional(),
  firstPage: z.number().int().positive().nullable().optional(),
  lastPage: z.number().int().positive().nullable().optional(),
  doi: z.string().refine(isValidDoiSyntax, "DOI con sintaxis no válida").nullable().optional(),
  doiIsExample: z.boolean().optional(),
  license: z.string().optional(),
  funding: z.string().nullable().optional(),
  conflicts: z.string().nullable().optional(),
  contributions: z.string().nullable().optional(),
  dataAvailability: z.string().nullable().optional(),
  acknowledgements: z.string().nullable().optional(),
  body: z.array(sectionSchema).optional(),
  figures: z.array(figureSchema).optional(),
  tables: z.array(tableSchema).optional(),
  references: z.array(referenceSchema).optional(),
  taxa: z.array(articleTaxonSchema).optional(),
  localities: z.array(localitySchema).optional(),
});

/** PATCH /api/articles/:id — edición integral de metadatos, texto, figuras, tablas, referencias, taxones y localidades. */
export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  const parsed = patchSchema.parse(await req.json());
  const { figures, tables, references, taxa, localities, ...scalarData } = parsed;

  const updated = await prisma.$transaction(async (tx) => {
    const art = await tx.article.update({ where: { id }, data: scalarData });
    if (figures !== undefined) {
      await tx.figure.deleteMany({ where: { articleId: id } });
      if (figures.length > 0) {
        await tx.figure.createMany({
          data: figures.map((f, order) => ({
            articleId: id,
            label: f.label.trim(),
            caption: f.caption.trim(),
            imageUrl: f.imageUrl.trim(),
            altText: f.altText?.trim() || null,
            credit: f.credit?.trim() || null,
            order,
          })),
        });
      }
    }
    if (tables !== undefined) {
      await tx.articleTable.deleteMany({ where: { articleId: id } });
      if (tables.length > 0) {
        await tx.articleTable.createMany({
          data: tables.map((t, order) => ({
            articleId: id,
            label: t.label.trim(),
            caption: t.caption.trim(),
            columns: t.columns,
            rows: t.rows,
            notes: t.notes?.trim() || null,
            order,
          })),
        });
      }
    }
    if (references !== undefined) {
      await tx.reference.deleteMany({ where: { articleId: id } });
      if (references.length > 0) {
        await tx.reference.createMany({
          data: references.map((r, i) => ({
            articleId: id,
            order: i + 1,
            text: r.text.trim(),
            doi: r.doi?.trim() || null,
            url: r.url?.trim() || null,
          })),
        });
      }
    }
    if (taxa !== undefined) {
      await tx.articleTaxon.deleteMany({ where: { articleId: id } });
      const uniqueTaxa = new Map<string, ArticleTaxonRole>();
      for (const t of taxa) uniqueTaxa.set(t.taxonId, t.role as ArticleTaxonRole);
      if (uniqueTaxa.size > 0) {
        await tx.articleTaxon.createMany({
          data: [...uniqueTaxa.entries()].map(([taxonId, role]) => ({ articleId: id, taxonId, role })),
        });
      }
    }
    if (localities !== undefined) {
      await tx.locality.deleteMany({ where: { articleId: id } });
      if (localities.length > 0) {
        await tx.locality.createMany({
          data: localities.map((l) => ({
            articleId: id,
            name: l.name,
            kind: l.kind as LocalityKind,
            country: l.country,
            region: l.region || null,
            latitude: l.latitude,
            longitude: l.longitude,
            elevationM: l.elevationM ?? null,
            description: l.description || null,
            isDemo: art.isDemo,
          })),
        });
      }
    }
    return art;
  });

  await refreshSearchText(id);
  return json(updated);
});
