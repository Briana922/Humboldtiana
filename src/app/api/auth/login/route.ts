import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, handler, HttpError, json } from "@/lib/api";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { roleList } from "@/lib/json";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

// Limitador simple en memoria (por instancia). En producción usar Redis o el proxy inverso.
const attempts = new Map<string, { n: number; until: number }>();

export const POST = handler(async (req: Request) => {
  assertSameOrigin(req);
  const { email, password } = schema.parse(await req.json());
  const key = email.toLowerCase();
  const a = attempts.get(key);
  if (a && a.n >= 5 && a.until > Date.now()) throw new HttpError(429, "Demasiados intentos. Inténtelo de nuevo en unos minutos.");

  const user = await prisma.user.findUnique({ where: { email: key } });
  const ok = user && user.active && (await verifyPassword(password, user.passwordHash));
  if (!ok) {
    attempts.set(key, { n: (a?.n ?? 0) + 1, until: Date.now() + 10 * 60_000 });
    throw new HttpError(401, "Correo o contraseña incorrectos");
  }
  attempts.delete(key);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  const roles = roleList(user.roles);
  await createSession({ id: user.id, name: user.name, email: user.email, roles });
  return json({ user: { id: user.id, name: user.name, email: user.email, roles } });
});
