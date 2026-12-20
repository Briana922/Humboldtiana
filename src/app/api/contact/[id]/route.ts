import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, json, requireApiUser } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/contact/:id — marcar un mensaje como atendido (editor en jefe). */
export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  const { handled } = z.object({ handled: z.boolean() }).parse(await req.json());
  return json(await prisma.contactMessage.update({ where: { id }, data: { handled } }));
});
