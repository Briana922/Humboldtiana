import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasRole } from "@/lib/auth/session";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";
import { buildIssueDoi } from "@/lib/doi";
import { site } from "@/lib/site";

export const GET = handler(async () => {
  const all = hasRole(await getCurrentUser(), "EDITOR_IN_CHIEF");
  const issues = await prisma.issue.findMany({
    where: all ? {} : { status: "PUBLISHED" },
    include: { volume: true, _count: { select: { articles: true } } },
    orderBy: [{ volume: { number: "desc" } }, { number: "desc" }],
  });
  return json(issues);
});

const schema = z.object({
  volumeId: z.string(),
  number: z.number().int().positive(),
  title: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  coverImage: z.string().optional(),
});

/** POST /api/issues — crear número (editor en jefe). */
export const POST = handler(async (req: Request) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const data = schema.parse(await req.json());
  const volume = await prisma.volume.findUnique({ where: { id: data.volumeId } });
  if (!volume) throw new HttpError(404, "Volumen no encontrado");
  if (await prisma.issue.findUnique({ where: { volumeId_number: { volumeId: volume.id, number: data.number } } })) throw new HttpError(409, "Ese número ya existe en el volumen");
  const issue = await prisma.issue.create({
    data: {
      ...data, year: volume.year, coverImage: data.coverImage || "/demo/covers/v1n1.svg",
      doi: buildIssueDoi({ year: volume.year, volume: volume.number, issue: data.number }), doiIsExample: site.doi.isExample,
    },
  });
  return json(issue, 201);
});
