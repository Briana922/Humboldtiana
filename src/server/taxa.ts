import "server-only";
import { prisma } from "@/lib/prisma";

export type TreeNode = { id: string; name: string; rank: string; common: string | null; isDemo: boolean; articles: number; children: TreeNode[] };

/** Árbol taxonómico completo con número de artículos acumulado por rama. */
export async function taxonTree(): Promise<TreeNode[]> {
  const all = await prisma.taxon.findMany({
    select: { id: true, scientificName: true, rank: true, commonName: true, isDemo: true, parentId: true, articles: { where: { article: { status: "PUBLISHED" } }, select: { articleId: true } } },
    orderBy: { scientificName: "asc" },
  });
  const nodes = new Map(all.map((t) => [t.id, { node: { id: t.id, name: t.scientificName, rank: t.rank, common: t.commonName, isDemo: t.isDemo, articles: 0, children: [] as TreeNode[] }, own: new Set(t.articles.map((a) => a.articleId)), parentId: t.parentId }]));
  const roots: TreeNode[] = [];
  for (const { node, parentId } of nodes.values()) {
    if (parentId && nodes.has(parentId)) nodes.get(parentId)!.node.children.push(node);
    else roots.push(node);
  }
  const collect = (id: string): Set<string> => {
    const entry = nodes.get(id)!;
    const set = new Set(entry.own);
    for (const c of entry.node.children) for (const a of collect(c.id)) set.add(a);
    entry.node.articles = set.size;
    return set;
  };
  roots.forEach((r) => collect(r.id));
  return roots;
}

export async function descendantIds(id: string): Promise<string[]> {
  const all = await prisma.taxon.findMany({ select: { id: true, parentId: true } });
  const byParent = new Map<string | null, string[]>();
  for (const t of all) {
    const list = byParent.get(t.parentId) ?? [];
    list.push(t.id);
    byParent.set(t.parentId, list);
  }
  const seen = new Set<string>([id]);
  const queue = [id];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const child of byParent.get(cur) ?? []) {
      if (!seen.has(child)) {
        seen.add(child);
        queue.push(child);
      }
    }
  }
  return [...seen];
}

export async function lineage(parentId: string | null) {
  const out: { id: string; scientificName: string; rank: string }[] = [];
  while (parentId) {
    const p = await prisma.taxon.findUnique({ where: { id: parentId }, select: { id: true, scientificName: true, rank: true, parentId: true } });
    if (!p) break;
    out.unshift(p);
    parentId = p.parentId;
  }
  return out;
}
