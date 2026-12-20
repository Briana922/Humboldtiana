import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, json, requireApiUser } from "@/lib/api";

/** GET /api/notifications — notificaciones del usuario autenticado. */
export const GET = handler(async (req: Request) => {
  const user = await requireApiUser(req);
  const items = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 25,
  });
  return json({ items, unread: items.filter((i) => !i.read).length });
});

const patchSchema = z.object({
  id: z.string().optional(),
  all: z.boolean().optional(),
});

/** PATCH /api/notifications — marcar una o todas las notificaciones como leídas. */
export const PATCH = handler(async (req: Request) => {
  const user = await requireApiUser(req);
  const data = patchSchema.parse(await req.json());
  if (data.all) {
    await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  } else if (data.id) {
    await prisma.notification.updateMany({ where: { id: data.id, userId: user.id }, data: { read: true } });
  }
  return json({ ok: true });
});
