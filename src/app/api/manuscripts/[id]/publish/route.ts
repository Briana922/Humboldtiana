import { z } from "zod";
import { handler, json, requireApiUser } from "@/lib/api";
import { publishManuscript } from "@/server/publish";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ issueId: z.string(), firstPage: z.number().int().positive().optional(), lastPage: z.number().int().positive().optional() });

/** POST /api/manuscripts/:id/publish — publicar artículo (editor en jefe). */
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  const article = await publishManuscript(user, id, schema.parse(await req.json()));
  return json({ id: article.id, slug: article.slug }, 201);
});
