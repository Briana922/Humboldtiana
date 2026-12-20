import { handler, json, requireApiUser } from "@/lib/api";
import { editorialStats } from "@/server/stats";

export const GET = handler(async (req: Request) => {
  await requireApiUser(req, ["EDITOR"]);
  return json(await editorialStats());
});
