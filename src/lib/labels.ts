import type {
  ArticleType, Discipline, ManuscriptStatus, Role, TaxonRank, LocalityKind,
  Recommendation, DecisionType, ReviewStatus, ArticleTaxonRole, FileKind,
} from "@prisma/client";

export const articleTypeLabel: Record<ArticleType, string> = {
  ORIGINAL_ARTICLE: "Artículo original",
  SCIENTIFIC_NOTE: "Nota científica",
  REVIEW: "Revisión",
  SHORT_COMMUNICATION: "Comunicación breve",
  BIODIVERSITY_INVENTORY: "Inventario de biodiversidad",
  NEW_RECORD: "Registro nuevo",
  TAXONOMIC_NOTE: "Nota taxonómica",
  SPECIES_DESCRIPTION: "Descripción de especie",
  NATURAL_HISTORY: "Historia natural",
  PERSPECTIVE: "Perspectiva",
  EDITORIAL: "Editorial",
};

/** Tipo de recurso para metadatos (JSON-LD / RIS / BibTeX) */
export const articleTypeEn: Record<ArticleType, string> = {
  ORIGINAL_ARTICLE: "Research Article",
  SCIENTIFIC_NOTE: "Scientific Note",
  REVIEW: "Review",
  SHORT_COMMUNICATION: "Short Communication",
  BIODIVERSITY_INVENTORY: "Biodiversity Inventory",
  NEW_RECORD: "New Record",
  TAXONOMIC_NOTE: "Taxonomic Note",
  SPECIES_DESCRIPTION: "Species Description",
  NATURAL_HISTORY: "Natural History",
  PERSPECTIVE: "Perspective",
  EDITORIAL: "Editorial",
};

export const disciplineLabel: Record<Discipline, string> = {
  TAXONOMY: "Taxonomía",
  SYSTEMATICS: "Sistemática",
  ZOOLOGY: "Zoología",
  BOTANY: "Botánica",
  MYCOLOGY: "Micología",
  ENTOMOLOGY: "Entomología",
  ECOLOGY: "Ecología",
  BIOGEOGRAPHY: "Biogeografía",
  EVOLUTION: "Evolución",
  CONSERVATION: "Conservación",
  BIODIVERSITY: "Biodiversidad",
  NATURAL_HISTORY: "Historia natural",
  PALEONTOLOGY: "Paleontología",
  LIMNOLOGY: "Limnología",
  TROPICAL_BIOLOGY: "Biología tropical",
  BIODIVERSITY_INFORMATICS: "Bioinformática aplicada a biodiversidad",
  BIOLOGICAL_COLLECTIONS: "Colecciones biológicas",
  MUSEOLOGY: "Museología científica",
  EXPLORATION: "Exploración y documentación",
};

export const manuscriptStatusLabel: Record<ManuscriptStatus, string> = {
  SUBMITTED: "Enviado",
  EDITORIAL_EVALUATION: "Evaluación editorial",
  UNDER_REVIEW: "En revisión",
  MAJOR_REVISION: "Revisión mayor",
  MINOR_REVISION: "Revisión menor",
  ACCEPTED: "Aceptado",
  PROOFREADING: "Corrección de pruebas",
  PUBLISHED: "Publicado",
  ARCHIVED: "Archivado",
  REJECTED: "Rechazado",
  WITHDRAWN: "Retirado",
};

export const roleLabel: Record<Role, string> = {
  AUTHOR: "Autor",
  REVIEWER: "Revisor",
  EDITOR: "Editor",
  EDITOR_IN_CHIEF: "Editor en jefe",
};

export const rankLabel: Record<TaxonRank, string> = {
  KINGDOM: "Reino",
  PHYLUM: "Filo / División",
  CLASS: "Clase",
  ORDER: "Orden",
  FAMILY: "Familia",
  SUBFAMILY: "Subfamilia",
  TRIBE: "Tribu",
  GENUS: "Género",
  SPECIES: "Especie",
  SUBSPECIES: "Subespecie",
  CLADE: "Clado",
};

export const localityKindLabel: Record<LocalityKind, string> = {
  SAMPLING_SITE: "Punto de muestreo",
  TYPE_LOCALITY: "Localidad tipo",
  EXPEDITION: "Expedición",
  RECORD: "Registro de especie",
  STUDY_AREA: "Área de estudio",
};

export const recommendationLabel: Record<Recommendation, string> = {
  ACCEPT: "Aceptar",
  MINOR_REVISION: "Revisión menor",
  MAJOR_REVISION: "Revisión mayor",
  REJECT: "Rechazar",
};

export const decisionLabel: Record<DecisionType, string> = {
  ACCEPT: "Aceptar",
  MINOR_REVISION: "Revisión menor",
  MAJOR_REVISION: "Revisión mayor",
  REJECT: "Rechazar",
  DESK_REJECT: "Rechazo editorial (sin revisión)",
};

export const reviewStatusLabel: Record<ReviewStatus, string> = {
  INVITED: "Invitado",
  ACCEPTED: "Aceptada",
  DECLINED: "Declinada",
  SUBMITTED: "Informe enviado",
  CANCELLED: "Cancelada",
};

export const taxonRoleLabel: Record<ArticleTaxonRole, string> = {
  NEW_TAXON: "Taxón nuevo",
  NEW_RECORD: "Nuevo registro",
  STUDIED: "Estudiado",
  MENTIONED: "Mencionado",
};

export const fileKindLabel: Record<FileKind, string> = {
  MANUSCRIPT: "Manuscrito",
  FIGURE: "Figura",
  SUPPLEMENTARY: "Material suplementario",
  REVISION: "Versión corregida",
  RESPONSE_LETTER: "Carta de respuesta",
  REVIEW_REPORT: "Informe de revisión",
  ARTICLE_PDF: "PDF del artículo",
  ISSUE_PDF: "PDF del número",
  COVER: "Portada",
  PROOF: "Pruebas de imprenta",
};

export function enumOptions<T extends string>(labels: Record<T, string>) {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}
