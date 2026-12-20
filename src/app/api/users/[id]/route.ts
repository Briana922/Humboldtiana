import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, HttpError, json, requireApiUser } from "@/lib/api";
import { roleList } from "@/lib/json";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({
  roles: z.array(z.enum(["AUTHOR", "REVIEWER", "EDITOR", "EDITOR_IN_CHIEF"])).min(1).optional(),
  active: z.boolean().optional(),
  expertise: z.array(z.string()).optional(),
});

/** PATCH /api/users/:id — administrar roles y estado de usuarios (editor en jefe). */
export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const me = await requireApiUser(req, ["EDITOR_IN_CHIEF"]);
  const { id } = await params;
  const data = schema.parse(await req.json());
  if (id === me.id && (data.active === false || (data.roles && !data.roles.includes("EDITOR_IN_CHIEF")))) {
    throw new HttpError(422, "No puede quitarse su propio rol de editor en jefe ni desactivar su cuenta");
  }
  const user = await prisma.user.update({ where: { id }, data: { roles: data.roles, active: data.active } });
  const roles = roleList(user.roles);
  if (roles.includes("REVIEWER")) {
    await prisma.reviewer.upsert({
      where: { userId: id },
      create: { userId: id, expertise: data.expertise ?? [], disciplines: [] },
      update: data.expertise ? { expertise: data.expertise } : {},
    });
  }
  return json({ id: user.id, roles, active: user.active });
});
