import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/api";
import type { CurrentUser } from "@/lib/auth/session";
import { buildArticleDoi } from "@/lib/doi";
import { slugify } from "@/lib/format";
import { refreshSearchText } from "@/lib/articles";
import { site } from "@/lib/site";
import { notifyUser } from "@/lib/notifications";
import { strList } from "@/lib/json";

type AuthorEntry = { name: string; affiliation?: string; orcid?: string; email?: string; corresponding?: boolean };

/** Busca o crea el perfil de autor (por ORCID si existe, si no por nombre exacto). */
async function upsertAuthor(tx: Prisma.TransactionClient, a: AuthorEntry) {
  const parts = a.name.trim().split(/\s+/);
  const givenName = parts.length > 1 ? parts.slice(0, Math.ceil(parts.length / 2)).join(" ") : parts[0];
  const familyName = parts.length > 1 ? parts.slice(Math.ceil(parts.length / 2)).join(" ") : "";
  if (a.orcid) {
    const existing = await tx.author.findUnique({ where: { orcid: a.orcid } });
    if (existing) return existing;
  }
  const byName = await tx.author.findFirst({ where: { givenName, familyName } });
  if (byName) return byName;
  let slug = slugify(a.name) || "autor";
  if (await tx.author.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
  return tx.author.create({ data: { slug, givenName, familyName, orcid: a.orcid || null, email: a.email || null, affiliation: a.affiliation || null } });
}

/**
 * Publica un manuscrito aceptado: crea el artículo, lo asigna a un número, genera el DOI
 * (de ejemplo mientras no exista prefijo real) y cierra el flujo editorial.
 */
export async function publishManuscript(user: CurrentUser, manuscriptId: string, opts: { issueId: string; firstPage?: number; lastPage?: number }) {
  const ms = await prisma.manuscript.findUnique({ where: { id: manuscriptId }, include: { article: true } });
  if (!ms) throw new HttpError(404, "Manuscrito no encontrado");
  if (ms.status !== "PROOFREADING") throw new HttpError(422, "Solo se pueden publicar manuscritos en «Corrección de pruebas»");
  if (ms.article) throw new HttpError(409, "Este manuscrito ya tiene un artículo asociado");
  const issue = await prisma.issue.findUnique({ where: { id: opts.issueId }, include: { volume: true, _count: { select: { articles: true } } } });
  if (!issue) throw new HttpError(404, "Número no encontrado");

  const article = await prisma.$transaction(async (tx) => {
    const authors = ms.authorsData as AuthorEntry[];
    const profiles = [];
    for (const a of authors) profiles.push(await upsertAuthor(tx, a));
    let slug = slugify(ms.title.replace(/\*/g, ""));
    if (await tx.article.findUnique({ where: { slug } })) slug = `${slug}-${ms.code.toLowerCase()}`;
    const events = await tx.manuscriptStatusEvent.findMany({ where: { manuscriptId }, orderBy: { createdAt: "asc" } });
    const acceptedAt = events.find((e) => e.toStatus === "ACCEPTED")?.createdAt;
    const revisedAt = (await tx.manuscriptRevision.findFirst({ where: { manuscriptId }, orderBy: { version: "desc" } }))?.createdAt;
    const sequence = issue._count.articles + 1;
    const created = await tx.article.create({
      data: {
        slug, title: ms.title, type: ms.type, status: "PUBLISHED", disciplines: strList(ms.disciplines), abstract: ms.abstract,
        keywords: strList(ms.keywords), keywordsEn: [], regions: [],
        body: [
          { id: "introduccion", title: "Introducción", content: "Incorpore aquí la introducción del artículo desde el editor de artículos del panel editorial." },
          { id: "metodos", title: "Materiales y métodos", content: "Describa la metodología, área de estudio y análisis empleados." },
          { id: "resultados", title: "Resultados", content: "Presente los resultados principales, vinculados a sus figuras y tablas." },
          { id: "discusion", title: "Discusión", content: "Discuta los hallazgos en el contexto de la literatura científica." },
        ],
        issueId: issue.id, orderInIssue: sequence, firstPage: opts.firstPage, lastPage: opts.lastPage,
        doi: buildArticleDoi({ year: issue.year, volume: issue.volume.number, issue: issue.number, sequence }), doiIsExample: site.doi.isExample,
        receivedAt: ms.submittedAt, revisedAt, acceptedAt, publishedAt: new Date(),
        funding: ms.funding, conflicts: ms.conflicts, dataAvailability: ms.dataAvailability,
        correspondingEmail: authors.find((a) => a.corresponding)?.email,
        manuscriptId: ms.id, isDemo: ms.isDemo,
        authors: {
          create: profiles.map((p, i) => ({ authorId: p.id, order: i + 1, isCorresponding: !!authors[i].corresponding, affiliation: authors[i].affiliation, creditRoles: [] })),
        },
      },
    });
    await tx.article.update({ where: { id: created.id }, data: { url: `/articulos/${created.slug}` } });
    await tx.manuscript.update({ where: { id: ms.id }, data: { status: "PUBLISHED" } });
    await tx.manuscriptStatusEvent.create({ data: { manuscriptId: ms.id, fromStatus: ms.status, toStatus: "PUBLISHED", actorId: user.id, note: `Publicado en Vol. ${issue.volume.number}, Núm. ${issue.number}` } });
    return created;
  });
  await refreshSearchText(article.id);
  await notifyUser(ms.submittedById, `¡Artículo publicado! (${ms.code})`, `Su manuscrito ha sido publicado en Vol. ${issue.volume.number}, Núm. ${issue.number}.`, `/articulos/${article.slug}`);
  return article;
}
