import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, handler, HttpError, json } from "@/lib/api";
import { hashPassword, passwordPolicy } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { roleList } from "@/lib/json";
import { isValidOrcid, normalizeOrcid } from "@/lib/orcid";
import { slugify } from "@/lib/format";

const schema = z.object({
  givenName: z.string().trim().min(1).max(100),
  familyName: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().refine(passwordPolicy.test, passwordPolicy.description),
  affiliation: z.string().trim().max(300).optional(),
  country: z.string().trim().max(100).optional(),
  orcid: z.string().trim().optional().refine((v) => !v || isValidOrcid(v), "ORCID no válido"),
});

/** Registro público: crea una cuenta con rol Autor y su perfil de autor. */
export const POST = handler(async (req: Request) => {
  assertSameOrigin(req);
  const data = schema.parse(await req.json());
  if (await prisma.user.findUnique({ where: { email: data.email } })) throw new HttpError(409, "Ya existe una cuenta con ese correo");
  const orcid = data.orcid ? normalizeOrcid(data.orcid) : null;
  if (orcid && (await prisma.author.findUnique({ where: { orcid } }))?.userId) throw new HttpError(409, "Ese ORCID ya está vinculado a otra cuenta");

  const name = `${data.givenName} ${data.familyName}`;
  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({ data: { email: data.email, name, passwordHash: await hashPassword(data.password), roles: ["AUTHOR"] } });
    const existing = orcid ? await tx.author.findUnique({ where: { orcid } }) : null;
    if (existing) await tx.author.update({ where: { id: existing.id }, data: { userId: u.id } });
    else {
      let slug = slugify(name);
      if (await tx.author.findUnique({ where: { slug } })) slug = `${slug}-${u.id.slice(-5)}`;
      await tx.author.create({
        data: { slug, givenName: data.givenName, familyName: data.familyName, email: data.email, orcid, affiliation: data.affiliation, country: data.country, userId: u.id },
      });
    }
    return u;
  });
  const roles = roleList(user.roles);
  await createSession({ id: user.id, name: user.name, email: user.email, roles });
  return json({ user: { id: user.id, name: user.name, roles } }, 201);
});
