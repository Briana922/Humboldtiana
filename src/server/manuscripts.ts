import "server-only";
import type { DecisionType, ManuscriptStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/api";
import { hasRole, type CurrentUser } from "@/lib/auth/session";
import { AUTHOR_REVISABLE, DECISION_TO_STATUS, REVIEWABLE, canTransition } from "@/lib/workflow";
import { decisionLabel, manuscriptStatusLabel } from "@/lib/labels";
import { roleList } from "@/lib/json";
import { notifyEditors, notifyUser } from "@/lib/notifications";

export type Access = "editor" | "author" | "reviewer";

/** Determina el tipo de acceso de un usuario a un manuscrito (o lanza 403/404). */
export async function manuscriptAccess(user: CurrentUser, manuscriptId: string): Promise<Access> {
  const ms = await prisma.manuscript.findUnique({
    where: { id: manuscriptId },
    select: { submittedById: true, reviews: { where: { reviewerId: user.id, status: { in: ["INVITED", "ACCEPTED", "SUBMITTED"] } }, select: { id: true } } },
  });
  if (!ms) throw new HttpError(404, "Manuscrito no encontrado");
  if (hasRole(user, "EDITOR")) return "editor";
  if (ms.submittedById === user.id) return "author";
  if (ms.reviews.length) return "reviewer";
  throw new HttpError(403, "No tiene acceso a este manuscrito");
}

/**
 * Vista de un manuscrito filtrada según el rol (revisión doble ciego):
 * - El autor no ve la identidad de los revisores ni los comentarios confidenciales.
 * - El revisor no ve la identidad de los autores ni los informes de otros revisores.
 */
export async function getManuscriptView(user: CurrentUser, id: string) {
  const access = await manuscriptAccess(user, id);
  const ms = await prisma.manuscript.findUniqueOrThrow({
    where: { id },
    include: {
      submittedBy: { select: { id: true, name: true, email: true } },
      handlingEditor: { select: { id: true, name: true } },
      files: { orderBy: { createdAt: "asc" } },
      reviews: { include: { reviewer: { select: { id: true, name: true } }, files: true }, orderBy: { invitedAt: "asc" } },
      decisions: { include: { editor: { select: { name: true } } }, orderBy: { createdAt: "asc" } },
      events: { include: { actor: { select: { name: true } } }, orderBy: { createdAt: "asc" } },
      revisions: { orderBy: { version: "asc" } },
      article: { select: { id: true, slug: true, status: true } },
    },
  });

  if (access === "editor") return { access, manuscript: ms };

  if (access === "author") {
    return {
      access,
      manuscript: {
        ...ms,
        handlingEditor: ms.handlingEditor ? { id: "", name: "Equipo editorial" } : null,
        reviews: ms.reviews
          .filter((r) => r.status === "SUBMITTED")
          .map((r, i) => ({ ...r, reviewerId: "", reviewer: { id: "", name: `Revisor ${i + 1}` }, commentsToEditor: null })),
        events: ms.events.map((e) => ({ ...e, actor: null })),
        decisions: ms.decisions.map((d) => ({ ...d, editor: { name: "Equipo editorial" } })),
      },
    };
  }

  // revisor
  const own = ms.reviews.filter((r) => r.reviewerId === user.id);
  const hasAccepted = own.some((r) => r.status === "ACCEPTED" || r.status === "SUBMITTED");
  return {
    access,
    manuscript: {
      ...ms,
      authorsData: [],
      coverLetter: null,
      submittedBy: { id: "", name: "Autores anónimos", email: "" },
      handlingEditor: null,
      files: hasAccepted ? ms.files.filter((f) => ["MANUSCRIPT", "REVISION", "FIGURE", "SUPPLEMENTARY", "RESPONSE_LETTER"].includes(f.kind)) : [],
      reviews: own,
      decisions: [],
      events: [],
      revisions: hasAccepted ? ms.revisions : [],
    },
  };
}

export type ManuscriptView = Awaited<ReturnType<typeof getManuscriptView>>;

async function logEvent(tx: Prisma.TransactionClient, manuscriptId: string, from: ManuscriptStatus | null, to: ManuscriptStatus, actorId: string, note?: string) {
  await tx.manuscriptStatusEvent.create({ data: { manuscriptId, fromStatus: from, toStatus: to, actorId, note } });
}

export async function changeStatus(user: CurrentUser, id: string, to: ManuscriptStatus, note?: string) {
  const ms = await prisma.manuscript.findUnique({ where: { id } });
  if (!ms) throw new HttpError(404, "Manuscrito no encontrado");
  if (to === "WITHDRAWN") {
    if (ms.submittedById !== user.id && !hasRole(user, "EDITOR")) throw new HttpError(403, "Solo los autores o editores pueden retirar el manuscrito");
  } else if (to === "PUBLISHED") {
    throw new HttpError(422, "Use la acción «Publicar» para crear el artículo y asignarlo a un número");
  } else if (!hasRole(user, "EDITOR")) {
    throw new HttpError(403, "Permisos insuficientes");
  }
  if (!canTransition(ms.status, to)) {
    throw new HttpError(422, `Transición no permitida: ${manuscriptStatusLabel[ms.status]} → ${manuscriptStatusLabel[to]}`);
  }
  return prisma.$transaction(async (tx) => {
    const updated = await tx.manuscript.update({
      where: { id },
      data: { status: to, handlingEditorId: ms.handlingEditorId ?? (hasRole(user, "EDITOR") ? user.id : undefined) },
    });
    await logEvent(tx, id, ms.status, to, user.id, note);
    return updated;
  });
}

export async function assignReviewer(user: CurrentUser, id: string, reviewerId: string, dueDays = 21) {
  const ms = await prisma.manuscript.findUnique({ where: { id } });
  if (!ms) throw new HttpError(404, "Manuscrito no encontrado");
  if (!REVIEWABLE.includes(ms.status)) throw new HttpError(422, "El manuscrito no está en una etapa que admita revisores");
  const reviewer = await prisma.user.findUnique({ where: { id: reviewerId } });
  if (!reviewer || !reviewer.active || !roleList(reviewer.roles).includes("REVIEWER")) throw new HttpError(422, "El usuario seleccionado no es un revisor activo");
  if (reviewer.id === ms.submittedById) throw new HttpError(422, "Un autor no puede revisar su propio manuscrito");
  const review = await prisma.$transaction(async (tx) => {
    const rev = await tx.review.upsert({
      where: { manuscriptId_reviewerId_round: { manuscriptId: id, reviewerId, round: ms.round } },
      create: { manuscriptId: id, reviewerId, round: ms.round, dueAt: new Date(Date.now() + dueDays * 86400000) },
      update: { status: "INVITED", invitedAt: new Date(), dueAt: new Date(Date.now() + dueDays * 86400000) },
    });
    if (ms.status === "EDITORIAL_EVALUATION") {
      await tx.manuscript.update({ where: { id }, data: { status: "UNDER_REVIEW", handlingEditorId: ms.handlingEditorId ?? user.id } });
      await logEvent(tx, id, ms.status, "UNDER_REVIEW", user.id, `Revisor invitado`);
    }
    return rev;
  });
  await notifyUser(reviewerId, `Nueva invitación de revisión (${ms.code})`, `Se le ha invitado a evaluar el manuscrito «${ms.title}». Plazo: ${dueDays} días.`, `/panel/revisiones/${review.id}`);
  return review;
}

export async function recordDecision(user: CurrentUser, id: string, decision: DecisionType, letter: string) {
  const ms = await prisma.manuscript.findUnique({ where: { id } });
  if (!ms) throw new HttpError(404, "Manuscrito no encontrado");
  const to = DECISION_TO_STATUS[decision];
  if (decision === "DESK_REJECT" ? !["SUBMITTED", "EDITORIAL_EVALUATION"].includes(ms.status) : !canTransition(ms.status, to)) {
    throw new HttpError(422, `No se puede registrar esta decisión en el estado «${manuscriptStatusLabel[ms.status]}»`);
  }
  const res = await prisma.$transaction(async (tx) => {
    const d = await tx.editorialDecision.create({ data: { manuscriptId: id, editorId: user.id, decision, round: ms.round, letter } });
    await tx.manuscript.update({ where: { id }, data: { status: to, handlingEditorId: ms.handlingEditorId ?? user.id } });
    await logEvent(tx, id, ms.status, to, user.id, `Decisión: ${decision}`);
    return d;
  });
  await notifyUser(ms.submittedById, `Decisión editorial sobre ${ms.code}`, `Decisión registrada: ${decisionLabel[decision]}. Consulte la carta editorial en el panel.`, `/panel/manuscritos/${ms.id}`);
  return res;
}

export async function submitRevision(user: CurrentUser, id: string, responseLetter: string, files: { kind: "REVISION" | "RESPONSE_LETTER" | "FIGURE" | "SUPPLEMENTARY"; data: Omit<Prisma.StoredFileCreateManyInput, "kind"> }[]) {
  const ms = await prisma.manuscript.findUnique({ where: { id } });
  if (!ms) throw new HttpError(404, "Manuscrito no encontrado");
  if (ms.submittedById !== user.id) throw new HttpError(403, "Solo el autor que envió el manuscrito puede subir versiones corregidas");
  if (!AUTHOR_REVISABLE.includes(ms.status)) throw new HttpError(422, "El manuscrito no tiene una revisión solicitada");
  const version = ms.currentVersion + 1;
  const result = await prisma.$transaction(async (tx) => {
    await tx.manuscriptRevision.create({ data: { manuscriptId: id, version, responseLetter, submittedById: user.id } });
    await tx.storedFile.createMany({ data: files.map((f) => ({ ...f.data, kind: f.kind, version, manuscriptId: id, uploadedById: user.id })) });
    await tx.manuscript.update({ where: { id }, data: { currentVersion: version, round: ms.round + 1, status: "EDITORIAL_EVALUATION" } });
    await logEvent(tx, id, ms.status, "EDITORIAL_EVALUATION", user.id, `Versión corregida v${version} enviada`);
    return { version };
  });
  await notifyEditors(`Versión corregida v${version} de ${ms.code}`, `Los autores han subido la revisión y carta de respuesta de «${ms.title}».`, `/panel/manuscritos/${ms.id}`, user.id);
  return result;
}
