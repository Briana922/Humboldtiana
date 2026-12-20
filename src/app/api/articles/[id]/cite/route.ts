import { prisma } from "@/lib/prisma";
import { handler, HttpError, json } from "@/lib/api";
import { articleCardInclude, toCitationData } from "@/lib/articles";
import { CITATION_FORMATS, formatCitation, type CitationFormat } from "@/lib/citation";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/articles/:id/cite?format=apa|vancouver|bibtex|ris  (sin formato → JSON con todos) */
export const GET = handler(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const a = await prisma.article.findFirst({ where: { OR: [{ id }, { slug: id }], status: "PUBLISHED" }, include: articleCardInclude });
  if (!a) throw new HttpError(404, "Artículo no encontrado");
  const data = toCitationData(a);
  const format = new URL(req.url).searchParams.get("format") as CitationFormat | null;
  if (!format) return json(Object.fromEntries(CITATION_FORMATS.map((f) => [f.id, formatCitation(data, f.id)])));
  const f = CITATION_FORMATS.find((x) => x.id === format);
  if (!f) throw new HttpError(400, "Formato no admitido");
  return new Response(formatCitation(data, f.id), {
    headers: { "Content-Type": `${f.mime}; charset=utf-8`, "Content-Disposition": `attachment; filename="${a.slug.slice(0, 50)}.${f.ext}"` },
  });
});
