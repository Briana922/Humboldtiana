import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, issues, authors, taxa, policies] = await Promise.all([
    prisma.article.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.issue.findMany({ where: { status: "PUBLISHED" }, select: { number: true, updatedAt: true, volume: { select: { number: true } } } }),
    prisma.author.findMany({ where: { articles: { some: {} } }, select: { slug: true } }),
    prisma.taxon.findMany({ select: { id: true } }),
    prisma.policy.findMany({ select: { slug: true, updatedAt: true } }),
  ]);
  const u = (p: string) => `${site.url}${p}`;
  return [
    ...["/", "/revista", "/articulos", "/numeros", "/autores", "/envio", "/sobre", "/editorial", "/contacto", "/biodiversidad", "/mapa", "/politicas"].map((p) => ({ url: u(p) })),
    ...articles.map((a) => ({ url: u(`/articulos/${a.slug}`), lastModified: a.updatedAt, priority: 0.9 })),
    ...issues.map((i) => ({ url: u(`/numeros/${i.volume.number}/${i.number}`), lastModified: i.updatedAt })),
    ...authors.map((a) => ({ url: u(`/autores/${a.slug}`) })),
    ...taxa.map((t) => ({ url: u(`/biodiversidad/${t.id}`) })),
    ...policies.map((p) => ({ url: u(`/politicas/${p.slug}`), lastModified: p.updatedAt })),
  ];
}
