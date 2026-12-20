import "server-only";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mailer";
import { site } from "@/lib/site";

export async function notifyUser(userId: string, title: string, body: string, href?: string) {
  try {
    await prisma.notification.create({ data: { userId, title, body, href } });
    const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true, isDemo: true } });
    if (u?.email) {
      const link = href ? `\n\nVer en el panel: ${site.url}${href}` : "";
      await sendMail({
        to: u.email,
        subject: `[${site.name}] ${title}`,
        text: `Hola ${u.name},\n\n${body}${link}\n\n— Equipo editorial de ${site.name}`,
      }).catch(() => {});
    }
  } catch (err) {
    console.warn("[notifyUser] No se pudo registrar la notificación:", err);
  }
}

export async function notifyEditors(title: string, body: string, href?: string, excludeUserId?: string) {
  try {
    const allUsers = await prisma.user.findMany({ where: { active: true }, select: { id: true, email: true, name: true, roles: true } });
    const targets = allUsers.filter((u) => {
      if (excludeUserId && u.id === excludeUserId) return false;
      const roles = Array.isArray(u.roles) ? u.roles : [];
      return roles.includes("EDITOR") || roles.includes("EDITOR_IN_CHIEF");
    });
    if (!targets.length) return;
    await prisma.notification.createMany({
      data: targets.map((u) => ({ userId: u.id, title, body, href })),
    });
    const link = href ? `\n\nVer en el panel: ${site.url}${href}` : "";
    await Promise.allSettled(
      targets.map((u) =>
        sendMail({
          to: u.email,
          subject: `[${site.name}] ${title}`,
          text: `Hola ${u.name},\n\n${body}${link}\n\n— ${site.name}`,
        }),
      ),
    );
  } catch (err) {
    console.warn("[notifyEditors] No se pudieron registrar notificaciones:", err);
  }
}
