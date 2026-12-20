import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth/session";
import { manuscriptAccess } from "@/server/manuscripts";
import { storage } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

/** Descarga de archivos con control de acceso según el rol y el manuscrito. */
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const file = await prisma.storedFile.findUnique({ where: { id }, include: { review: true } });
  if (!file) throw new HttpError(404, "Archivo no encontrado");
  const isPublic = ["ARTICLE_PDF", "ISSUE_PDF", "COVER"].includes(file.kind) || (file.kind === "SUPPLEMENTARY" && !!file.articleId);
  if (!isPublic) {
    const user = await getCurrentUser();
    if (!user) throw new HttpError(401, "Debe iniciar sesión");
    const msId = file.manuscriptId ?? file.review?.manuscriptId;
    if (!msId) throw new HttpError(403, "Acceso denegado");
    const access = await manuscriptAccess(user, msId);
    if (access === "reviewer") {
      const own = file.review?.reviewerId === user.id;
      const allowed = ["MANUSCRIPT", "REVISION", "FIGURE", "SUPPLEMENTARY", "RESPONSE_LETTER"].includes(file.kind);
      const accepted = await prisma.review.count({ where: { manuscriptId: msId, reviewerId: user.id, status: { in: ["ACCEPTED", "SUBMITTED"] } } });
      if (!own && !(allowed && accepted)) throw new HttpError(403, "Acceso denegado");
    }
    if (access === "author" && file.kind === "REVIEW_REPORT" && file.review?.status !== "SUBMITTED") throw new HttpError(403, "Acceso denegado");
  }
  const data = await storage.get(file.storageKey);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.sizeBytes),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
      "Cache-Control": isPublic ? "public, max-age=3600" : "private, no-store",
    },
  });
});
