import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";

export const GET = handler(async () => json(await prisma.volume.findMany({ include: { issues: { orderBy: { number: "asc" } } }, orderBy: { number: "desc" } })));

const schema = z.object({ number: z.number().int().positive(), year: z.number().int().min(2000).max(2200) });

/** POST /api/volumes — crear volumen (editor en jefe). */
export const POST = handler(async (req: Request) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const data = schema.parse(await req.json());
  if (await prisma.volume.findUnique({ where: { number: data.number } })) throw new HttpError(409, "Ese volumen ya existe");
  return json(await prisma.volume.create({ data }), 201);
});
