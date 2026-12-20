import type { ManuscriptStatus, DecisionType } from "@prisma/client";

/**
 * Flujo editorial de HUMBOLDTIANA:
 * Enviado → Evaluación editorial → En revisión → Revisión mayor / Revisión menor
 * → Aceptado → Corrección de pruebas → Publicado → Archivado
 * (con salidas a Rechazado o Retirado).
 */
export const PIPELINE: ManuscriptStatus[] = [
  "SUBMITTED",
  "EDITORIAL_EVALUATION",
  "UNDER_REVIEW",
  "MAJOR_REVISION",
  "MINOR_REVISION",
  "ACCEPTED",
  "PROOFREADING",
  "PUBLISHED",
  "ARCHIVED",
];

export const TRANSITIONS: Record<ManuscriptStatus, ManuscriptStatus[]> = {
  SUBMITTED: ["EDITORIAL_EVALUATION", "REJECTED", "WITHDRAWN"],
  EDITORIAL_EVALUATION: ["UNDER_REVIEW", "REJECTED", "WITHDRAWN"],
  UNDER_REVIEW: ["MAJOR_REVISION", "MINOR_REVISION", "ACCEPTED", "REJECTED", "WITHDRAWN"],
  MAJOR_REVISION: ["UNDER_REVIEW", "EDITORIAL_EVALUATION", "REJECTED", "WITHDRAWN"],
  MINOR_REVISION: ["UNDER_REVIEW", "EDITORIAL_EVALUATION", "ACCEPTED", "REJECTED", "WITHDRAWN"],
  ACCEPTED: ["PROOFREADING"],
  PROOFREADING: ["PUBLISHED", "ACCEPTED"],
  PUBLISHED: ["ARCHIVED"],
  ARCHIVED: [],
  REJECTED: ["ARCHIVED"],
  WITHDRAWN: ["ARCHIVED"],
};

export function canTransition(from: ManuscriptStatus, to: ManuscriptStatus) {
  return TRANSITIONS[from].includes(to);
}

/** Estado resultante de cada decisión editorial. */
export const DECISION_TO_STATUS: Record<DecisionType, ManuscriptStatus> = {
  ACCEPT: "ACCEPTED",
  MINOR_REVISION: "MINOR_REVISION",
  MAJOR_REVISION: "MAJOR_REVISION",
  REJECT: "REJECTED",
  DESK_REJECT: "REJECTED",
};

/** Estados en los que el autor puede subir una versión corregida. */
export const AUTHOR_REVISABLE: ManuscriptStatus[] = ["MAJOR_REVISION", "MINOR_REVISION"];

/** Estados en los que el editor puede asignar revisores. */
export const REVIEWABLE: ManuscriptStatus[] = ["EDITORIAL_EVALUATION", "UNDER_REVIEW"];

/** Posición en la línea de tiempo visible para el autor (los estados de revisión comparten paso). */
export function pipelineStep(status: ManuscriptStatus): number {
  switch (status) {
    case "SUBMITTED": return 0;
    case "EDITORIAL_EVALUATION": return 1;
    case "UNDER_REVIEW": return 2;
    case "MAJOR_REVISION":
    case "MINOR_REVISION": return 3;
    case "ACCEPTED": return 4;
    case "PROOFREADING": return 5;
    case "PUBLISHED": return 6;
    case "ARCHIVED": return 7;
    default: return -1;
  }
}

export const AUTHOR_TIMELINE = [
  { label: "Enviado", hint: "Recibimos su manuscrito." },
  { label: "Evaluación editorial", hint: "El equipo editorial verifica alcance y formato." },
  { label: "En revisión", hint: "Revisión por pares (doble ciego)." },
  { label: "Revisión", hint: "Se solicitaron cambios: suba una versión corregida." },
  { label: "Aceptado", hint: "El manuscrito fue aceptado para publicación." },
  { label: "Corrección de pruebas", hint: "Revise las pruebas de imprenta." },
  { label: "Publicado", hint: "El artículo está disponible en acceso abierto." },
  { label: "Archivado", hint: "Registro cerrado y preservado." },
];
