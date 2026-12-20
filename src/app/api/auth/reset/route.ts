import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, handler, HttpError, json } from "@/lib/api";
import { hashPassword, passwordPolicy } from "@/lib/auth/password";

const schema = z.object({
  token: z.string().min(32, "Enlace de recuperación inválido"),
  password: z.string().refine(passwordPolicy.test, passwordPolicy.description),
});

/** POST /api/auth/reset — restablece la contraseña usando un token de un solo uso. */
export const POST = handler(async (req: Request) => {
  assertSameOrigin(req);
  const { token, password } = schema.parse(await req.json());
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new HttpError(400, "El enlace de recuperación es inválido o ha expirado. Solicite uno nuevo.");
  }

  const passwordHash = await hashPassword(password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);

  return json({ ok: true, message: "Contraseña actualizada correctamente. Ya puede ingresar con su nueva clave." });
});
