import { z } from "zod";
import type { ArticleType, Discipline } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";
import { hasRole } from "@/lib/auth/session";
import { articleTypeLabel, disciplineLabel } from "@/lib/labels";
import { isValidOrcid, normalizeOrcid } from "@/lib/orcid";
import { checkUpload, saveUpload } from "@/lib/storage";
import { nextManuscriptCode } from "@/lib/manuscript-code";
import { notifyEditors } from "@/lib/notifications";

/** GET /api/manuscripts — autores: los propios; editores: todos (filtro ?status=). */
export const GET = handler(async (req: Request) => {
  const user = await requireApiUser(req);
  const status = new URL(req.url).searchParams.get("status");
  const where = hasRole(user, "EDITOR") ? (status ? { status: status as "SUBMITTED" } : {}) : { submittedById: user.id };
  const list = await prisma.manuscript.findMany({
    where,
    select: { id: true, code: true, title: true, type: true, status: true, submittedAt: true, updatedAt: true, currentVersion: true },
    orderBy: { submittedAt: "desc" },
  });
  return json(list);
});

const authorSchema = z.object({
  name: z.string().trim().min(2, "Nombre de autor requerido"),
  affiliation: z.string().trim().min(2, "Afiliación requerida"),
  orcid: z.string().trim().optional().refine((v) => !v || isValidOrcid(v), "ORCID no válido"),
  email: z.string().trim().email().optional().or(z.literal("")),
  corresponding: z.boolean().default(false),
});

const schema = z.object({
  title: z.string().trim().min(10, "El título es demasiado corto").max(400),
  type: z.string().refine((t) => t in articleTypeLabel, "Tipo de artículo no válido"),
  abstract: z.string().trim().min(100, "El resumen debe tener al menos 100 caracteres").max(4000),
  keywords: z.array(z.string().trim().min(1)).min(3, "Indique al menos 3 palabras clave").max(10),
  disciplines: z.array(z.string().refine((d) => d in disciplineLabel)).min(1, "Seleccione al menos un área"),
  authors: z.array(authorSchema).min(1).refine((a) => a.some((x) => x.corresponding), "Indique un autor de correspondencia"),
  coverLetter: z.string().max(5000).optional(),
  conflicts: z.string().trim().min(3, "La declaración de conflictos es obligatoria"),
  funding: z.string().max(2000).optional(),
  dataAvailability: z.string().trim().min(3, "La declaración de disponibilidad de datos es obligatoria"),
  ethicsStatement: z.string().max(3000).optional(),
  declarations: z.literal("true", { message: "Debe aceptar las declaraciones de originalidad y ética" }),
});

/** POST /api/manuscripts (multipart/form-data) — envío de manuscrito. Genera HUMB-AAAA-NNNN. */
export const POST = handler(async (req: Request) => {
  const user = await requireApiUser(req);
  const form = await req.formData();
  const data = schema.parse({
    title: form.get("title"),
    type: form.get("type"),
    abstract: form.get("abstract"),
    keywords: String(form.get("keywords") ?? "").split(/[;,]/).map((k) => k.trim()).filter(Boolean),
    disciplines: form.getAll("disciplines").map(String),
    authors: JSON.parse(String(form.get("authors") ?? "[]")),
    coverLetter: form.get("coverLetter") || undefined,
    conflicts: form.get("conflicts"),
    funding: form.get("funding") || undefined,
    dataAvailability: form.get("dataAvailability"),
    ethicsStatement: form.get("ethicsStatement") || undefined,
    declarations: form.get("declarations"),
  });

  const manuscriptFile = form.get("manuscript");
  if (!(manuscriptFile instanceof File) || manuscriptFile.size === 0) throw new HttpError(422, "Debe adjuntar el archivo del manuscrito");
  const figures = form.getAll("figures").filter((f): f is File => f instanceof File && f.size > 0);
  const supplementary = form.getAll("supplementary").filter((f): f is File => f instanceof File && f.size > 0);
  const errors = [checkUpload(manuscriptFile, "document"), ...figures.map((f) => checkUpload(f, "image")), ...supplementary.map((f) => checkUpload(f, "any"))].filter(Boolean);
  if (errors.length) throw new HttpError(422, errors.join(" "));

  const stored = [
    { kind: "MANUSCRIPT" as const, meta: await saveUpload(manuscriptFile, "manuscripts") },
    ...(await Promise.all(figures.map(async (f) => ({ kind: "FIGURE" as const, meta: await saveUpload(f, "figures") })))),
    ...(await Promise.all(supplementary.map(async (f) => ({ kind: "SUPPLEMENTARY" as const, meta: await saveUpload(f, "supplementary") })))),
  ];

  const ms = await prisma.$transaction(async (tx) => {
    const code = await nextManuscriptCode(tx);
    const created = await tx.manuscript.create({
      data: {
        code, title: data.title, type: data.type as ArticleType, abstract: data.abstract, keywords: data.keywords,
        disciplines: data.disciplines as Discipline[],
        authorsData: data.authors.map((a) => ({ ...a, orcid: a.orcid ? normalizeOrcid(a.orcid) : "" })),
        coverLetter: data.coverLetter, conflicts: data.conflicts, funding: data.funding, dataAvailability: data.dataAvailability,
        ethicsStatement: data.ethicsStatement, submittedById: user.id,
      },
    });
    await tx.storedFile.createMany({ data: stored.map((s) => ({ ...s.meta, kind: s.kind, manuscriptId: created.id, uploadedById: user.id })) });
    await tx.manuscriptStatusEvent.create({ data: { manuscriptId: created.id, toStatus: "SUBMITTED", actorId: user.id, note: "Manuscrito recibido" } });
    return created;
  });
  await notifyEditors(`Nuevo manuscrito recibido (${ms.code})`, `«${ms.title}» ha sido enviado para evaluación editorial.`, `/panel/manuscritos/${ms.id}`, user.id);
  return json({ id: ms.id, code: ms.code }, 201);
});
