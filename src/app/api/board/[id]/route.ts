import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, json, requireApiUser } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  position: z.string().trim().min(2).max(200).optional(),
  affiliation: z.string().trim().max(300).nullable().optional(),
  country: z.string().trim().max(120).nullable().optional(),
  orcid: z.string().trim().max(40).nullable().optional(),
  order: z.number().int().optional(),
  isDemo: z.boolean().optional(),
});

export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  const data = patchSchema.parse(await req.json());
  const updated = await prisma.editorialBoardMember.update({ where: { id }, data });
  return json(updated);
});

export const DELETE = handler(async (req: Request, { params }: Ctx) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  await prisma.editorialBoardMember.delete({ where: { id } });
  return json({ deleted: true });
});
