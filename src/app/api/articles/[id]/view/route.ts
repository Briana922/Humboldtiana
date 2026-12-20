import { prisma } from "@/lib/prisma";
import { handler, json } from "@/lib/api";

const BOT_RE = /bot|crawler|spider|slurp|bingpreview|lighthouse|headless|curl|wget|python/i;

/** POST /api/articles/:id/view — registra una lectura desde el navegador (excluye bots). */
export const POST = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const ua = req.headers.get("user-agent") ?? "";
  if (BOT_RE.test(ua)) return json({ counted: false });
  const { id } = await params;
  await prisma.article.updateMany({
    where: { id, status: "PUBLISHED" },
    data: { views: { increment: 1 } },
  });
  return json({ counted: true });
});
