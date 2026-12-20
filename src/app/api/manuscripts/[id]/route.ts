import { handler, json, requireApiUser } from "@/lib/api";
import { getManuscriptView } from "@/server/manuscripts";

type Ctx = { params: Promise<{ id: string }> };
export const GET = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireApiUser(req);
  const { id } = await params;
  return json(await getManuscriptView(user, id));
});
