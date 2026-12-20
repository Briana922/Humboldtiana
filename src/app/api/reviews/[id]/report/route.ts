import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";
import { checkUpload, saveUpload } from "@/lib/storage";
import { notifyEditors } from "@/lib/notifications";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({
  recommendation: z.enum(["ACCEPT", "MINOR_REVISION", "MAJOR_REVISION", "REJECT"]),
  commentsToAuthor: z.string().trim().min(50, "Los comentarios para los autores deben tener al menos 50 caracteres"),
  commentsToEditor: z.string().max(5000).optional(),
});

/** POST multipart — el revisor sube su informe y recomendación. */
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req, ["REVIEWER"]);
  const { id } = await params;
  const review = await prisma.review.findUnique({ where: { id }, include: { manuscript: { select: { id: true, code: true, title: true } } } });
  if (!review || review.reviewerId !== user.id) throw new HttpError(404, "Revisión no encontrada");
  if (review.status !== "ACCEPTED") throw new HttpError(422, "Solo puede enviar el informe de una revisión aceptada y pendiente");
  const form = await req.formData();
  const data = schema.parse({
    recommendation: form.get("recommendation"),
    commentsToAuthor: form.get("commentsToAuthor"),
    commentsToEditor: form.get("commentsToEditor") || undefined,
  });
  const file = form.get("report");
  let stored = null;
  if (file instanceof File && file.size > 0) {
    const err = checkUpload(file, "document");
    if (err) throw new HttpError(422, err);
    stored = await saveUpload(file, "reviews");
  }
  const updated = await prisma.$transaction(async (tx) => {
    if (stored) await tx.storedFile.create({ data: { ...stored, kind: "REVIEW_REPORT", reviewId: id, uploadedById: user.id } });
    return tx.review.update({ where: { id }, data: { ...data, status: "SUBMITTED", submittedAt: new Date() } });
  });
  await notifyEditors(
    `Informe de revisión recibido (${review.manuscript.code})`,
    `Se envió un informe de evaluación por pares para «${review.manuscript.title}».`,
    `/panel/manuscritos/${review.manuscript.id}`,
    user.id,
  );
  return json(updated);
});
