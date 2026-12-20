import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/api";
import { articleFullInclude } from "@/lib/articles";
import { buildIssuePdf } from "@/lib/pdf";

type Ctx = { params: Promise<{ id: string }> };

/** Descarga del número completo: portada, tabla de contenidos y todos los artículos. */
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const issue = await prisma.issue.findFirst({ where: { id, status: "PUBLISHED" }, include: { volume: true } });
  if (!issue) throw new HttpError(404, "Número no encontrado");
  const articles = await prisma.article.findMany({ where: { issueId: id, status: "PUBLISHED" }, include: articleFullInclude, orderBy: { orderInIssue: "asc" } });
  const pdf = await buildIssuePdf(issue, articles);
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="humboldtiana-vol${issue.volume.number}-num${issue.number}-${issue.year}.pdf"`,
    },
  });
});
