import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, handler, json } from "@/lib/api";
import { sendMail } from "@/lib/mailer";
import { site } from "@/lib/site";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Ingrese un correo electrónico válido"),
});

/** POST /api/auth/forgot — solicita un enlace de recuperación de contraseña (válido por 1 hora). */
export const POST = handler(async (req: Request) => {
  assertSameOrigin(req);
  const { email } = schema.parse(await req.json());
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true, active: true } });

  let devResetUrl: string | undefined;
  if (user && user.active) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    const resetUrl = `${site.url}/restablecer?token=${rawToken}`;
    const result = await sendMail({
      to: user.email,
      subject: `[${site.name}] Recuperación de contraseña`,
      text: `Hola ${user.name},\n\nRecibimos una solicitud para restablecer su contraseña en ${site.name}.\n\nAbra este enlace (válido durante 1 hora):\n${resetUrl}\n\nSi no solicitó este cambio, puede ignorar este mensaje.`,
    });

    if (process.env.NODE_ENV !== "production" || result.mode === "outbox") {
      devResetUrl = `/restablecer?token=${rawToken}`;
    }
  }

  return json({
    ok: true,
    message: "Si existe una cuenta activa con ese correo, enviamos las instrucciones de recuperación.",
    ...(devResetUrl ? { devResetUrl } : {}),
  });
});
