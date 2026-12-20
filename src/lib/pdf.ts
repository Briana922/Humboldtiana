import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import type { ArticleFull } from "./articles";
import { articleTypeLabel } from "./labels";
import { formatDate, pages as pageRange } from "./format";
import { site } from "./site";
import { toAPA } from "./citation";
import { strList } from "./json";

/**
 * Generación de PDF editorial (A4) para artículos y números completos.
 * Embebe fuentes Unicode reales (IBM Plex Serif + IBM Plex Sans vía fontkit),
 * figuras científicas de alta resolución (JPG / PNG) y portadas de número.
 */

const A4: [number, number] = [595.28, 841.89];
const MARGIN = { top: 72, bottom: 64, left: 60, right: 60 };
const GREEN = rgb(0.13, 0.28, 0.18);
const GREEN_MID = rgb(0.17, 0.35, 0.22);
const INK = rgb(0.09, 0.1, 0.1);
const MUTED = rgb(0.36, 0.38, 0.38);
const GOLD = rgb(0.66, 0.53, 0.23);
const PAPER = rgb(0.98, 0.97, 0.94);
const BORDER = rgb(0.84, 0.82, 0.77);
const DEMO_RED = rgb(0.6, 0.2, 0.15);

type Fonts = { serif: PDFFont; serifBold: PDFFont; serifItalic: PDFFont; sans: PDFFont; sansBold: PDFFont };
type Run = { text: string; font: PDFFont };

const FALLBACK_GLYPHS: Record<string, string> = {
  "♀": "(hembra)",
  "♂": "(macho)",
  "≈": "~",
  "≥": ">=",
  "≤": "<=",
  "→": "->",
  "←": "<-",
  "′": "'",
  "″": '"',
  "α": "alfa",
  "β": "beta",
  "γ": "gamma",
  "δ": "delta",
  "μ": "µ",
  "σ": "sigma",
  "χ": "chi",
  " ": " ",
  " ": " ",
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
};

/**
 * Conserva todos los caracteres Unicode soportados por la fuente embebida (IBM Plex),
 * y solo sustituye glifos fuera del subconjunto latin-ext para evitar errores de codificación.
 */
function sanitizer(font: PDFFont) {
  const cache = new Map<string, string>();
  return (text: string) =>
    Array.from(text)
      .map((ch) => {
        if (cache.has(ch)) return cache.get(ch)!;
        try {
          font.encodeText(ch);
          cache.set(ch, ch);
          return ch;
        } catch {
          let out = FALLBACK_GLYPHS[ch] ?? ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          try {
            font.encodeText(out);
          } catch {
            out = "?";
          }
          cache.set(ch, out);
          return out;
        }
      })
      .join("");
}

async function tryEmbedLocalImage(doc: PDFDocument, imageUrl?: string | null): Promise<PDFImage | null> {
  if (!imageUrl || !imageUrl.startsWith("/")) return null;
  const cleanRel = imageUrl.replace(/^\/+/, "");
  const publicRoot = path.resolve(process.cwd(), "public");
  const abs = path.resolve(publicRoot, cleanRel);
  if (!abs.startsWith(publicRoot)) return null;
  const ext = path.extname(abs).toLowerCase();
  if (ext !== ".jpg" && ext !== ".jpeg" && ext !== ".png") return null;
  try {
    const bytes = await fs.readFile(abs);
    return ext === ".png" ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
  } catch {
    return null;
  }
}

async function loadFonts(doc: PDFDocument): Promise<Fonts> {
  try {
    doc.registerFontkit(fontkit);
    const root = path.join(process.cwd(), "node_modules");
    const [serifB, serifBoldB, serifItalicB, sansB, sansBoldB] = await Promise.all([
      fs.readFile(path.join(root, "@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-400-normal.woff")),
      fs.readFile(path.join(root, "@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-600-normal.woff")),
      fs.readFile(path.join(root, "@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-400-italic.woff")),
      fs.readFile(path.join(root, "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff")),
      fs.readFile(path.join(root, "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff")),
    ]);
    return {
      serif: await doc.embedFont(serifB, { subset: true }),
      serifBold: await doc.embedFont(serifBoldB, { subset: true }),
      serifItalic: await doc.embedFont(serifItalicB, { subset: true }),
      sans: await doc.embedFont(sansB, { subset: true }),
      sansBold: await doc.embedFont(sansBoldB, { subset: true }),
    };
  } catch {
    return {
      serif: await doc.embedFont(StandardFonts.TimesRoman),
      serifBold: await doc.embedFont(StandardFonts.TimesRomanBold),
      serifItalic: await doc.embedFont(StandardFonts.TimesRomanItalic),
      sans: await doc.embedFont(StandardFonts.Helvetica),
      sansBold: await doc.embedFont(StandardFonts.HelveticaBold),
    };
  }
}

class Layout {
  page!: PDFPage;
  y = 0;
  pageNo = 0;
  readonly width = A4[0] - MARGIN.left - MARGIN.right;
  clean: (t: string) => string;

  constructor(private doc: PDFDocument, private f: Fonts, private header: string, private footer: string, private demo: boolean, startPage = 1) {
    this.clean = sanitizer(f.serif);
    this.pageNo = startPage - 1;
    this.newPage();
  }

  newPage() {
    this.page = this.doc.addPage(A4);
    this.pageNo++;
    const { page, f } = this;
    page.drawText(this.clean(this.header), { x: MARGIN.left, y: A4[1] - 40, size: 7.8, font: f.sans, color: MUTED });
    page.drawLine({ start: { x: MARGIN.left, y: A4[1] - 48 }, end: { x: A4[0] - MARGIN.right, y: A4[1] - 48 }, thickness: 0.6, color: GOLD });
    page.drawLine({ start: { x: MARGIN.left, y: 48 }, end: { x: A4[0] - MARGIN.right, y: 48 }, thickness: 0.4, color: BORDER });
    page.drawText(this.clean(this.footer), { x: MARGIN.left, y: 34, size: 7.4, font: f.sans, color: MUTED });
    const num = String(this.pageNo);
    page.drawText(num, { x: A4[0] - MARGIN.right - f.sansBold.widthOfTextAtSize(num, 8), y: 34, size: 8, font: f.sansBold, color: GREEN });
    if (this.demo) {
      page.drawText("DEMO — contenido ficticio", { x: A4[0] - MARGIN.right - 115, y: A4[1] - 40, size: 7.4, font: f.sansBold, color: DEMO_RED });
    }
    this.y = A4[1] - MARGIN.top;
  }

  ensure(h: number) {
    if (this.y - h < MARGIN.bottom) this.newPage();
  }

  space(h: number) {
    this.y -= h;
  }

  paragraph(text: string, opts: { size?: number; leading?: number; font?: PDFFont; color?: ReturnType<typeof rgb>; indent?: number; align?: "left" | "center" } = {}) {
    const cleanedMarkup = text.replace(/~([^\s~]+)~/g, "$1").replace(/\^([^\s^]+)\^/g, "$1").replace(/`([^`]+)`/g, "$1");
    const size = opts.size ?? 9.8;
    const leading = opts.leading ?? size * 1.48;
    const base = opts.font ?? this.f.serif;
    const color = opts.color ?? INK;
    const runs = this.parseRuns(cleanedMarkup, base);
    const words: Run[] = [];
    for (const r of runs) for (const w of r.text.split(/(\s+)/)) if (w) words.push({ text: w, font: r.font });
    const maxW = this.width - (opts.indent ?? 0);
    let line: Run[] = [];
    let lineW = 0;
    const flush = () => {
      while (line.length && /^\s+$/.test(line[line.length - 1].text)) line.pop();
      if (!line.length) return;
      this.ensure(leading);
      const total = line.reduce((s, r) => s + r.font.widthOfTextAtSize(r.text, size), 0);
      let x = MARGIN.left + (opts.indent ?? 0) + (opts.align === "center" ? (maxW - total) / 2 : 0);
      for (const r of line) {
        this.page.drawText(r.text, { x, y: this.y - size, size, font: r.font, color });
        x += r.font.widthOfTextAtSize(r.text, size);
      }
      this.y -= leading;
      line = [];
      lineW = 0;
    };
    for (const w of words) {
      const t = /^\s+$/.test(w.text) ? " " : this.clean(w.text);
      const ww = w.font.widthOfTextAtSize(t, size);
      if (t === " " && line.length === 0) continue;
      if (lineW + ww > maxW && t !== " ") flush();
      line.push({ text: t, font: w.font });
      lineW += ww;
    }
    flush();
  }

  heading(text: string, size = 11.5) {
    this.ensure(size * 3.2);
    this.space(size * 0.65);
    this.paragraph(text, { size, font: this.f.sansBold, color: GREEN_MID });
    this.space(3);
  }

  rule() {
    this.ensure(10);
    this.page.drawLine({ start: { x: MARGIN.left, y: this.y }, end: { x: A4[0] - MARGIN.right, y: this.y }, thickness: 0.5, color: BORDER });
    this.space(10);
  }

  figure(img: PDFImage, label: string, caption: string, credit?: string | null) {
    const maxW = this.width - 16;
    const maxH = 260;
    const scale = Math.min(maxW / img.width, maxH / img.height, 1);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const boxH = drawH + 16;
    this.ensure(boxH + 48);
    const x = MARGIN.left + (this.width - drawW) / 2;
    const imgY = this.y - drawH - 8;

    this.page.drawRectangle({
      x: MARGIN.left,
      y: imgY - 8,
      width: this.width,
      height: boxH,
      color: PAPER,
      borderColor: BORDER,
      borderWidth: 0.6,
    });
    this.page.drawImage(img, { x, y: imgY, width: drawW, height: drawH });
    this.y = imgY - 16;
    const creditPart = credit ? ` (${credit})` : "";
    this.paragraph(`**${label}.** ${caption}${creditPart}`, { size: 8.4, leading: 12, color: MUTED });
    this.space(8);
  }

  table(columns: string[], rows: string[][], size = 7.8) {
    if (!columns.length) return;
    const colW = this.width / columns.length;
    const draw = (cells: string[], font: PDFFont, bg?: ReturnType<typeof rgb>) => {
      const lines = cells.map((c) => this.wrap(this.clean(c), font, size, colW - 8));
      const h = Math.max(...lines.map((l) => l.length)) * size * 1.4 + 6;
      this.ensure(h);
      if (bg) this.page.drawRectangle({ x: MARGIN.left, y: this.y - h + 2, width: this.width, height: h, color: bg });
      lines.forEach((ls, i) =>
        ls.forEach((l, j) => this.page.drawText(l, { x: MARGIN.left + i * colW + 4, y: this.y - size - 2 - j * size * 1.4, size, font, color: INK })),
      );
      this.y -= h;
    };
    this.rule();
    draw(columns, this.f.sansBold, PAPER);
    this.page.drawLine({ start: { x: MARGIN.left, y: this.y + 2 }, end: { x: A4[0] - MARGIN.right, y: this.y + 2 }, thickness: 0.4, color: GOLD });
    for (const r of rows) draw(r.map(String), this.f.sans);
    this.rule();
  }

  private wrap(text: string, font: PDFFont, size: number, maxW: number) {
    const out: string[] = [];
    let cur = "";
    for (const w of text.split(/\s+/)) {
      const next = cur ? `${cur} ${w}` : w;
      if (font.widthOfTextAtSize(next, size) > maxW && cur) { out.push(cur); cur = w; } else cur = next;
    }
    if (cur) out.push(cur);
    return out.length ? out : [""];
  }

  private parseRuns(text: string, base: PDFFont): Run[] {
    const runs: Run[] = [];
    const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      if (m.index > last) runs.push({ text: text.slice(last, m.index), font: base });
      const tok = m[0];
      runs.push(tok.startsWith("**") ? { text: tok.slice(2, -2), font: this.f.serifBold } : { text: tok.slice(1, -1), font: this.f.serifItalic });
      last = m.index + tok.length;
    }
    if (last < text.length) runs.push({ text: text.slice(last), font: base });
    return runs;
  }
}

type Section = { id: string; title: string; content: string };

async function writeArticle(doc: PDFDocument, f: Fonts, a: ArticleFull) {
  const keywords = strList(a.keywords);
  const keywordsEn = strList(a.keywordsEn);
  const vol = a.issue ? `Vol. ${a.issue.volume.number}, Núm. ${a.issue.number} (${a.issue.year})` : "Artículo en línea";
  const pr = pageRange(a.firstPage, a.lastPage);
  const header = `HUMBOLDTIANA · ${vol}${pr ? ` · pp. ${pr}` : ""}`;
  const footer = `${a.doi ? `DOI: ${a.doi}${a.doiIsExample ? " (ejemplo)" : ""} · ` : ""}${site.license.id} · Acceso abierto`;
  const L = new Layout(doc, f, header, footer, a.isDemo, a.firstPage ?? 1);

  L.paragraph(articleTypeLabel[a.type].toUpperCase(), { size: 8.2, font: f.sansBold, color: GREEN_MID });
  L.space(6);
  L.paragraph(a.title, { size: 17, leading: 22, font: f.serifBold });
  if (a.titleEn) { L.space(2); L.paragraph(a.titleEn, { size: 10.8, font: f.serifItalic, color: MUTED }); }
  L.space(8);
  const affs = Array.from(new Set(a.authors.map((x) => x.affiliation ?? x.author.affiliation ?? "").filter(Boolean)));
  L.paragraph(
    a.authors.map((x) => `${x.author.givenName} ${x.author.familyName}${affs.length > 1 ? ` [${affs.indexOf(x.affiliation ?? x.author.affiliation ?? "") + 1}]` : ""}${x.isCorresponding ? "*" : ""}`).join(", "),
    { size: 10.5, font: f.serif },
  );
  L.space(2);
  affs.forEach((af, i) => L.paragraph(`${affs.length > 1 ? `[${i + 1}] ` : ""}${af}`, { size: 8.2, font: f.sans, color: MUTED }));
  const corr = a.authors.find((x) => x.isCorresponding);
  if (corr) L.paragraph(`* Autor de correspondencia: ${corr.author.givenName} ${corr.author.familyName}${a.correspondingEmail ? ` <${a.correspondingEmail}>` : ""}`, { size: 8.2, font: f.sans, color: MUTED });
  L.space(6);
  L.paragraph(`Recibido: ${formatDate(a.receivedAt)} · Revisado: ${formatDate(a.revisedAt)} · Aceptado: ${formatDate(a.acceptedAt)} · Publicado: ${formatDate(a.publishedAt)}`, { size: 7.8, font: f.sans, color: MUTED });
  L.rule();

  L.heading("Resumen", 10.2);
  L.paragraph(a.abstract, { size: 9.2 });
  if (keywords.length) L.paragraph(`**Palabras clave:** ${keywords.join("; ")}`, { size: 8.8 });
  if (a.abstractEn) {
    L.heading("Abstract", 10.2);
    L.paragraph(a.abstractEn, { size: 9.2 });
    if (keywordsEn.length) L.paragraph(`**Keywords:** ${keywordsEn.join("; ")}`, { size: 8.8 });
  }
  L.rule();

  const sections = (a.body as unknown as Section[]) ?? [];
  for (const s of sections) {
    L.heading(s.title);
    for (const raw of s.content.split(/\n{2,}/)) {
      const p = raw.trim();
      if (!p) continue;
      if (p.startsWith("### ")) L.heading(p.slice(4), 10);
      else { L.paragraph(p.replace(/^> /gm, "")); L.space(3); }
    }
  }

  for (const t of a.tables) {
    L.heading(`${t.label}. ${t.caption}`, 9.2);
    L.table(t.columns as string[], t.rows as string[][]);
    if (t.notes) L.paragraph(t.notes, { size: 7.4, font: f.sans, color: MUTED });
  }

  if (a.figures.length > 0) {
    L.heading("Figuras y láminas", 10.8);
    for (const fig of a.figures) {
      const embedded = await tryEmbedLocalImage(doc, fig.imageUrl);
      if (embedded) {
        L.figure(embedded, fig.label, fig.caption, fig.credit);
      } else {
        L.heading(fig.label, 9.2);
        L.paragraph(`${fig.caption} [Gráfico vectorial interactivo disponible en la edición digital.]`, { size: 8.4, color: MUTED });
      }
    }
  }

  const backMatter: [string, string | null][] = [
    ["Agradecimientos", a.acknowledgements],
    ["Financiación", a.funding],
    ["Conflictos de interés", a.conflicts],
    ["Contribuciones de autoría (CRediT)", a.contributions],
    ["Disponibilidad de datos", a.dataAvailability],
  ];
  for (const [title, text] of backMatter) if (text) { L.heading(title, 9.8); L.paragraph(text, { size: 8.8 }); }

  if (a.references.length) {
    L.heading("Referencias", 10.2);
    for (const r of a.references) { L.paragraph(r.text, { size: 8.4, indent: 12 }); L.space(2); }
  }

  L.rule();
  L.paragraph(`Cómo citar: ${toAPA({
    id: a.id, title: a.title, year: (a.publishedAt ?? a.createdAt).getUTCFullYear(), journal: "Humboldtiana",
    authors: a.authors.map((x) => ({ givenName: x.author.givenName, familyName: x.author.familyName })),
    volume: a.issue?.volume.number, issue: a.issue?.number, firstPage: a.firstPage, lastPage: a.lastPage, doi: a.doi,
  })}`, { size: 7.8, font: f.sans, color: MUTED });
  L.paragraph(`© Los autores. Artículo de acceso abierto distribuido bajo la licencia ${site.license.name}.`, { size: 7.8, font: f.sans, color: MUTED });
  if (a.isDemo) L.paragraph("AVISO: este artículo, sus autores, afiliaciones, datos y DOI son ficticios y se incluyen solo con fines de DEMOSTRACIÓN.", { size: 7.8, font: f.sansBold, color: DEMO_RED });
}

export async function buildArticlePdf(a: ArticleFull): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(a.title);
  doc.setAuthor(a.authors.map((x) => `${x.author.givenName} ${x.author.familyName}`).join("; "));
  doc.setSubject(`Humboldtiana${a.doi ? ` · doi:${a.doi}` : ""}`);
  doc.setKeywords(strList(a.keywords));
  doc.setProducer("HUMBOLDTIANA v3");
  doc.setLanguage(a.language);
  await writeArticle(doc, await loadFonts(doc), a);
  return doc.save();
}

export async function buildIssuePdf(
  issue: { volume: { number: number }; number: number; year: number; title: string | null; description: string | null; coverImage?: string | null; publishedAt: Date | null; doi: string | null; isDemo: boolean },
  articles: ArticleFull[],
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const f = await loadFonts(doc);
  doc.setTitle(`Humboldtiana Vol. ${issue.volume.number} Núm. ${issue.number} (${issue.year})`);
  doc.setProducer("HUMBOLDTIANA v3");

  const cover = doc.addPage(A4);
  const clean = sanitizer(f.serif);
  cover.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: PAPER });
  cover.drawRectangle({ x: 0, y: A4[1] - 270, width: A4[0], height: 270, color: GREEN });
  cover.drawLine({ start: { x: 48, y: A4[1] - 270 }, end: { x: A4[0] - 48, y: A4[1] - 270 }, thickness: 1.5, color: GOLD });

  const coverImg = await tryEmbedLocalImage(doc, issue.coverImage);
  if (coverImg) {
    const thumbH = 190;
    const thumbW = Math.min(145, (coverImg.width / coverImg.height) * thumbH);
    const tx = A4[0] - 54 - thumbW;
    const ty = A4[1] - 230;
    cover.drawRectangle({ x: tx - 3, y: ty - 3, width: thumbW + 6, height: thumbH + 6, borderColor: GOLD, borderWidth: 1, color: GREEN });
    cover.drawImage(coverImg, { x: tx, y: ty, width: thumbW, height: thumbH });
  }

  cover.drawText("HUMBOLDTIANA", { x: 54, y: A4[1] - 110, size: 32, font: f.serifBold, color: rgb(0.98, 0.97, 0.93) });
  cover.drawText(clean("Revista Internacional de Biodiversidad,"), { x: 54, y: A4[1] - 138, size: 10, font: f.sans, color: rgb(0.85, 0.82, 0.7) });
  cover.drawText(clean("Historia Natural y Ciencias de la Vida"), { x: 54, y: A4[1] - 153, size: 10, font: f.sans, color: rgb(0.85, 0.82, 0.7) });
  cover.drawText(clean(`Volumen ${issue.volume.number} · Número ${issue.number} · ${issue.year}`), { x: 54, y: A4[1] - 210, size: 13, font: f.sansBold, color: rgb(0.85, 0.74, 0.48) });

  let y = A4[1] - 312;
  if (issue.title) { cover.drawText(clean(issue.title), { x: 54, y, size: 15, font: f.serifItalic, color: INK }); y -= 30; }
  cover.drawText("Tabla de contenidos", { x: 54, y, size: 11, font: f.sansBold, color: GREEN_MID });
  y -= 22;
  for (const a of articles) {
    const pr = pageRange(a.firstPage, a.lastPage) ?? "";
    const t = clean(a.title.replace(/\*/g, ""));
    const short = t.length > 78 ? t.slice(0, 76) + "…" : t;
    cover.drawText(short, { x: 54, y, size: 9.2, font: f.serif, color: INK });
    cover.drawText(pr, { x: A4[0] - 54 - f.sans.widthOfTextAtSize(pr, 8.5), y, size: 8.5, font: f.sans, color: MUTED });
    y -= 13;
    cover.drawText(clean(a.authors.map((x) => x.author.familyName).join(", ")), { x: 54, y, size: 7.8, font: f.sans, color: MUTED });
    y -= 19;
    if (y < 120) break;
  }
  if (issue.doi) cover.drawText(clean(`DOI del número: ${issue.doi}${issue.isDemo ? " (ejemplo)" : ""}`), { x: 54, y: 80, size: 8, font: f.sans, color: MUTED });
  cover.drawText(clean(`Acceso abierto · ${site.license.name}`), { x: 54, y: 66, size: 8, font: f.sans, color: MUTED });
  if (issue.isDemo) cover.drawText("NÚMERO DE DEMOSTRACIÓN — contenido ficticio", { x: 54, y: 50, size: 8.5, font: f.sansBold, color: DEMO_RED });

  for (const a of articles) await writeArticle(doc, f, a);
  return doc.save();
}
