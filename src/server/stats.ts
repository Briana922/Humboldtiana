import "server-only";
import { prisma } from "@/lib/prisma";
import { disciplineLabel, manuscriptStatusLabel } from "@/lib/labels";
import { disciplineList, roleList } from "@/lib/json";
import type { Discipline, ManuscriptStatus } from "@prisma/client";

/** Estadísticas del dashboard editorial. */
export async function editorialStats() {
  const [byStatus, published, candidateReviewers, authors, issuesPublished, articles, submissions, reviews] = await Promise.all([
    prisma.manuscript.groupBy({ by: ["status"], _count: true }),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.user.findMany({
      where: { active: true, reviews: { some: { status: { in: ["ACCEPTED", "SUBMITTED", "INVITED"] } } } },
      select: { id: true, roles: true },
    }),
    prisma.author.count(),
    prisma.issue.count({ where: { status: "PUBLISHED" } }),
    prisma.article.findMany({ where: { status: "PUBLISHED" }, select: { disciplines: true, views: true, downloads: true } }),
    prisma.manuscript.findMany({ select: { submittedAt: true } }),
    prisma.review.findMany({ where: { status: "SUBMITTED", submittedAt: { not: null } }, select: { invitedAt: true, submittedAt: true } }),
  ]);
  const activeReviewers = candidateReviewers.filter((u) => roleList(u.roles).includes("REVIEWER")).length;
  const count = (s: ManuscriptStatus[]) => byStatus.filter((b) => s.includes(b.status)).reduce((n, b) => n + b._count, 0);

  const months = new Map<string, number>();
  for (const s of submissions) {
    const k = s.submittedAt.toISOString().slice(0, 7);
    months.set(k, (months.get(k) ?? 0) + 1);
  }
  const disc = new Map<Discipline, number>();
  for (const a of articles) for (const d of disciplineList(a.disciplines)) disc.set(d, (disc.get(d) ?? 0) + 1);
  const avgReviewDays = reviews.length
    ? Math.round(reviews.reduce((s, r) => s + (r.submittedAt!.getTime() - r.invitedAt.getTime()) / 86400000, 0) / reviews.length)
    : null;

  return {
    cards: {
      received: submissions.length,
      inReview: count(["UNDER_REVIEW", "MAJOR_REVISION", "MINOR_REVISION", "EDITORIAL_EVALUATION"]),
      accepted: count(["ACCEPTED", "PROOFREADING"]),
      rejected: count(["REJECTED"]),
      published,
      activeReviewers,
      authors,
      issuesPublished,
      views: articles.reduce((s, a) => s + a.views, 0),
      downloads: articles.reduce((s, a) => s + a.downloads, 0),
      avgReviewDays,
    },
    byStatus: (Object.keys(manuscriptStatusLabel) as ManuscriptStatus[])
      .map((s) => ({ status: s, label: manuscriptStatusLabel[s], count: count([s]) }))
      .filter((x) => x.count > 0),
    byMonth: [...months.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, n]) => ({ month, envíos: n })),
    byDiscipline: [...disc.entries()].sort((a, b) => b[1] - a[1]).map(([d, n]) => ({ discipline: disciplineLabel[d], artículos: n })),
  };
}
