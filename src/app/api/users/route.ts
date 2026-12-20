import { prisma } from "@/lib/prisma";
import { handler, json, requireApiUser } from "@/lib/api";
import { roleList, strList } from "@/lib/json";
import type { Role } from "@prisma/client";

/** GET /api/users?role=REVIEWER — listado (editores; los editores solo ven revisores). */
export const GET = handler(async (req: Request) => {
  const user = await requireApiUser(req, ["EDITOR"]);
  const role = new URL(req.url).searchParams.get("role") as Role | null;
  const chief = user.roles.includes("EDITOR_IN_CHIEF");
  const users = await prisma.user.findMany({
    where: chief ? {} : { active: true },
    select: { id: true, name: true, email: true, roles: true, active: true, isDemo: true, createdAt: true, lastLoginAt: true, reviewerProfile: { select: { expertise: true } } },
    orderBy: { name: "asc" },
  });
  const mapped = users.map((u) => ({
    ...u,
    roles: roleList(u.roles),
    reviewerProfile: u.reviewerProfile ? { expertise: strList(u.reviewerProfile.expertise) } : null,
  }));
  const filtered = chief
    ? (role ? mapped.filter((u) => u.roles.includes(role)) : mapped)
    : mapped.filter((u) => u.roles.includes("REVIEWER"));
  return json(filtered);
});
