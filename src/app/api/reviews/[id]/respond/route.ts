import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ accept: z.boolean() });

/** El revisor acepta o declina la invitación. */
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req, ["REVIEWER"]);
  const { id } = await params;
  const { accept } = schema.parse(await req.json());
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review || review.reviewerId !== user.id) throw new HttpError(404, "Invitación no encontrada");
  if (review.status !== "INVITED") throw new HttpError(422, "La invitación ya fue respondida");
  return json(await prisma.review.update({ where: { id }, data: { status: accept ? "ACCEPTED" : "DECLINED", respondedAt: new Date() } }));
});
