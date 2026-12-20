import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, handler, json } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional(), // trampa anti-spam (honeypot)
});

export const POST = handler(async (req: Request) => {
  assertSameOrigin(req);
  const { website: _hp, ...data } = schema.parse(await req.json());
  void _hp;
  await prisma.contactMessage.create({ data });
  return json({ ok: true }, 201);
});
