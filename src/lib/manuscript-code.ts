import type { Prisma } from "@prisma/client";

/** Genera HUMB-AAAA-NNNN de forma atómica usando una secuencia anual (UPSERT con incremento). */
export async function nextManuscriptCode(tx: Prisma.TransactionClient, year = new Date().getUTCFullYear()) {
  const seq = await tx.manuscriptSequence.upsert({
    where: { year },
    create: { year, last: 1 },
    update: { last: { increment: 1 } },
  });
  return formatManuscriptCode(year, seq.last);
}

export function formatManuscriptCode(year: number, n: number) {
  return `HUMB-${year}-${String(n).padStart(4, "0")}`;
}
