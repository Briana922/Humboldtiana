import { z } from "zod";
import { handler, json, requireApiUser } from "@/lib/api";
import { changeStatus } from "@/server/manuscripts";
import { manuscriptStatusLabel } from "@/lib/labels";
import type { ManuscriptStatus } from "@prisma/client";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ status: z.string().refine((s) => s in manuscriptStatusLabel), note: z.string().max(2000).optional() });

export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req);
  const { id } = await params;
  const { status, note } = schema.parse(await req.json());
  return json(await changeStatus(user, id, status as ManuscriptStatus, note));
});
