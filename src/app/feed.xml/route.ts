import { prisma } from "@/lib/prisma";
import { site } from "@/lib/site";
import { stripInline } from "@/lib/rich-text";

export const dynamic = "force-dynamic";
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Canal RSS 2.0 con los últimos artículos publicados. */
export async function GET() {
  const items = await prisma.article.findMany({ where: { status: "PUBLISHED" }, include: { authors: { include: { author: true }, orderBy: { order: "asc" } } }, orderBy: { publishedAt: "desc" }, take: 30 });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>HUMBOLDTIANA</title><link>${site.url}</link><description>${x(site.subtitle)}</description><language>es</language>
  ${items.map((a) => `<item>
    <title>${x(stripInline(a.title))}</title><link>${site.url}/articulos/${a.slug}</link><guid isPermaLink="true">${site.url}/articulos/${a.slug}</guid>
    <pubDate>${(a.publishedAt ?? a.createdAt).toUTCString()}</pubDate>
    ${a.authors.map((au) => `<dc:creator>${x(`${au.author.givenName} ${au.author.familyName}`)}</dc:creator>`).join("")}
    <description>${x(stripInline(a.abstract))}</description>
  </item>`).join("\n  ")}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
