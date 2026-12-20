import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/api";
import { articleFullInclude } from "@/lib/articles";
import { buildArticlePdf } from "@/lib/pdf";

type Ctx = { params: Promise<{ id: string }> };

/** PDF del artículo, generado al vuelo (?download=1 fuerza la descarga). */
export const GET = handler(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const a = await prisma.article.findFirst({ where: { OR: [{ id }, { slug: id }], status: "PUBLISHED" }, include: articleFullInclude });
  if (!a) throw new HttpError(404, "Artículo no encontrado");
  const pdf = await buildArticlePdf(a);
  await prisma.article.update({ where: { id: a.id }, data: { downloads: { increment: 1 } } });
  const name = `humboldtiana-${a.issue ? `${a.issue.volume.number}-${a.issue.number}-` : ""}${a.slug.slice(0, 60)}.pdf`;
  const disposition = new URL(req.url).searchParams.get("download") ? "attachment" : "inline";
  return new Response(Buffer.from(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `${disposition}; filename="${name}"`, "Cache-Control": "public, max-age=3600" },
  });
});
