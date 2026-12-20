import { z } from "zod";
import { handler, json, requireApiUser } from "@/lib/api";
import { recordDecision } from "@/server/manuscripts";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({
  decision: z.enum(["ACCEPT", "MINOR_REVISION", "MAJOR_REVISION", "REJECT", "DESK_REJECT"]),
  letter: z.string().trim().min(20, "La carta de decisión debe tener al menos 20 caracteres"),
});

export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req, ["EDITOR"]);
  const { id } = await params;
  const { decision, letter } = schema.parse(await req.json());
  return json(await recordDecision(user, id, decision, letter), 201);
});
