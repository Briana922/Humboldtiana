import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, json, requireApiUser } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]).optional(),
  title: z.string().max(200).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  coverImage: z.string().max(500).nullable().optional(),
  coverCaption: z.string().max(500).nullable().optional(),
});

/** PATCH /api/issues/:id — editar portada, metadatos o publicar un número (editor en jefe). */
export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  const data = schema.parse(await req.json());
  const issue = await prisma.issue.update({
    where: { id },
    data: { ...data, ...(data.status === "PUBLISHED" ? { publishedAt: new Date() } : {}) },
  });
  return json(issue);
});
