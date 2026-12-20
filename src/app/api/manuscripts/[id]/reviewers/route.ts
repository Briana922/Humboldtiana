import { z } from "zod";
import { handler, json, requireApiUser } from "@/lib/api";
import { assignReviewer } from "@/server/manuscripts";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ reviewerId: z.string(), dueDays: z.number().int().min(7).max(90).optional() });

export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req, ["EDITOR"]);
  const { id } = await params;
  const { reviewerId, dueDays } = schema.parse(await req.json());
  return json(await assignReviewer(user, id, reviewerId, dueDays), 201);
});
