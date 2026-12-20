import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";

type Ctx = { params: Promise<{ slug: string }> };

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { slug } = await params;
  const p = await prisma.policy.findUnique({ where: { slug } });
  if (!p) throw new HttpError(404, "Política no encontrada");
  return json(p);
});

const schema = z.object({ title: z.string().min(3), summary: z.string().min(3), body: z.string().min(20) });

/** PUT /api/policies/:slug — administrar políticas (editor en jefe). */
export const PUT = handler(async (req: Request, { params }: Ctx) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { slug } = await params;
  return json(await prisma.policy.update({ where: { slug }, data: schema.parse(await req.json()) }));
});
