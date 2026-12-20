import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, json, requireApiUser } from "@/lib/api";

/** GET /api/board — listado del comité editorial ordenado. */
export const GET = handler(async () => {
  const members = await prisma.editorialBoardMember.findMany({ orderBy: { order: "asc" } });
  return json(members);
});

const createSchema = z.object({
  name: z.string().trim().min(2).max(200),
  position: z.string().trim().min(2).max(200),
  affiliation: z.string().trim().max(300).nullable().optional(),
  country: z.string().trim().max(120).nullable().optional(),
  orcid: z.string().trim().max(40).nullable().optional(),
  order: z.number().int().optional(),
  isDemo: z.boolean().optional(),
});

/** POST /api/board — añadir miembro al comité editorial (editor en jefe). */
export const POST = handler(async (req: Request) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const data = createSchema.parse(await req.json());
  const count = await prisma.editorialBoardMember.count();
  const created = await prisma.editorialBoardMember.create({
    data: {
      name: data.name,
      position: data.position,
      affiliation: data.affiliation || null,
      country: data.country || null,
      orcid: data.orcid || null,
      order: data.order ?? count,
      isDemo: data.isDemo ?? false,
    },
  });
  return json(created, 201);
});
