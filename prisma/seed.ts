/**
 * Seed de DEMOSTRACIÓN de HUMBOLDTIANA.
 * Ejecutar con: npm run db:seed   (borra y recrea todos los datos)
 * Con SEED_ONLY_IF_EMPTY=true solo actúa si la base no tiene usuarios (arranque en un servidor nuevo).
 *
 * En producción las cuentas DEMO quedan desactivadas (salvo DEMO_ACCOUNTS_ACTIVE=true) y, si se definen
 * ADMIN_EMAIL y ADMIN_PASSWORD, se crea una cuenta real de administración (editor jefe).
 *
 * Todo el contenido generado es FICTICIO y está marcado con isDemo = true.
 */
import { PrismaClient, type ArticleType, type Discipline, type ManuscriptStatus, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { DEMO_PASSWORD, demoAuthors, demoBoard, demoUsers } from "./seed-data/people";
import { taxa } from "./seed-data/taxa";
import { articles, workflowManuscripts } from "./seed-data/articles";
import { policies } from "./seed-data/policies";
import { makeDemoOrcid } from "../src/lib/orcid";
import { buildArticleDoi, buildIssueDoi } from "../src/lib/doi";
import { normalizeForSearch, slugify } from "../src/lib/format";
import { formatManuscriptCode } from "../src/lib/manuscript-code";
import { createStorage } from "../src/lib/storage-core";

const prisma = new PrismaClient();
const storage = createStorage(prisma);
const DOI_PREFIX = process.env.DOI_PREFIX ?? "10.XXXX";
const d = (s: string) => new Date(`${s}T12:00:00Z`);
const addDays = (date: Date, n: number) => new Date(date.getTime() + n * 86400000);

async function placeholderPdf(title: string, code: string, label: string) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  page.drawText("HUMBOLDTIANA", { x: 64, y: 770, size: 18, font: bold, color: rgb(0.13, 0.28, 0.18) });
  page.drawText(`${label} · ${code}`, { x: 64, y: 745, size: 11, font });
  const words = title.replace(/\*/g, "").split(" ");
  let line = "";
  let y = 700;
  for (const w of words) {
    if (font.widthOfTextAtSize(line + " " + w, 13) > 460) { page.drawText(line, { x: 64, y, size: 13, font: bold }); y -= 18; line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  page.drawText(line, { x: 64, y, size: 13, font: bold });
  page.drawText("DOCUMENTO DE DEMOSTRACIÓN — contenido ficticio.", { x: 64, y: y - 40, size: 10, font: bold, color: rgb(0.6, 0.2, 0.15) });
  return Buffer.from(await doc.save());
}

async function storeFile(folder: string, name: string, data: Buffer, mime = "application/pdf") {
  const key = `${folder}/${crypto.randomUUID()}${path.extname(name)}`;
  await storage.put(key, data);
  return { storageKey: key, originalName: name, mimeType: mime, sizeBytes: data.length, sha256: crypto.createHash("sha256").update(data).digest("hex") };
}

async function reset() {
  // Orden inverso de dependencias
  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.contactMessage.deleteMany(),
    prisma.policy.deleteMany(),
    prisma.editorialBoardMember.deleteMany(),
    prisma.speciesRecord.deleteMany(),
    prisma.locality.deleteMany(),
    prisma.articleTaxon.deleteMany(),
    prisma.supplementaryMaterial.deleteMany(),
    prisma.reference.deleteMany(),
    prisma.figure.deleteMany(),
    prisma.articleTable.deleteMany(),
    prisma.articleAuthor.deleteMany(),
    prisma.storedFile.deleteMany(),
    prisma.article.deleteMany(),
    prisma.editorialDecision.deleteMany(),
    prisma.review.deleteMany(),
    prisma.manuscriptRevision.deleteMany(),
    prisma.manuscriptStatusEvent.deleteMany(),
    prisma.manuscript.deleteMany(),
    prisma.manuscriptSequence.deleteMany(),
    prisma.issue.deleteMany(),
    prisma.volume.deleteMany(),
    prisma.reviewer.deleteMany(),
    prisma.author.deleteMany(),
    prisma.user.deleteMany(),
  ]);
  // Taxones: borrar de hojas a raíz
  for (let i = 0; i < 12; i++) {
    const leaves = await prisma.taxon.findMany({ where: { children: { none: {} } }, select: { id: true } });
    if (!leaves.length) break;
    await prisma.taxon.deleteMany({ where: { id: { in: leaves.map((l) => l.id) } } });
  }
  await storage.removePrefix("demo");
}

const isProduction = process.env.NODE_ENV === "production";
const demoAccountsActive = process.env.DEMO_ACCOUNTS_ACTIVE ? process.env.DEMO_ACCOUNTS_ACTIVE === "true" : !isProduction;

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    if (isProduction) console.warn("⚠ ADMIN_EMAIL / ADMIN_PASSWORD no definidos: no se creó cuenta de administración.");
    return;
  }
  if (password.length < 12) throw new Error("ADMIN_PASSWORD debe tener al menos 12 caracteres.");
  await prisma.user.create({
    data: {
      email,
      name: process.env.ADMIN_NAME?.trim() || "Administración editorial",
      roles: ["EDITOR_IN_CHIEF", "EDITOR"],
      passwordHash: await bcrypt.hash(password, 12),
      isDemo: false,
    },
  });
  console.log(`→ Cuenta de administración: ${email}`);
}

async function main() {
  if (process.env.SEED_ONLY_IF_EMPTY === "true" && (await prisma.user.count()) > 0) {
    console.log("✔ La base ya tiene datos: no se ejecuta el seed.");
    return;
  }
  console.log("→ Limpiando datos anteriores…");
  await reset();

  console.log("→ Usuarios DEMO");
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const users: Record<string, { id: string }> = {};
  for (const u of demoUsers) {
    users[u.key] = await prisma.user.create({
      data: { email: u.email, name: u.name, roles: [...u.roles] as Role[], passwordHash, isDemo: true, active: demoAccountsActive },
    });
  }
  await createAdmin();
  await prisma.reviewer.createMany({
    data: [
      { userId: users.reviewer.id, expertise: ["Scarabaeinae", "Ecología de insectos", "Bosques montanos"], disciplines: ["ENTOMOLOGY", "ECOLOGY"] },
      { userId: users.reviewer2.id, expertise: ["Biogeografía andina", "Anfibios", "Filogeografía"], disciplines: ["BIOGEOGRAPHY", "ZOOLOGY", "EVOLUTION"] },
      { userId: users.editor2.id, expertise: ["Flora altoandina", "Hongos entomopatógenos"], disciplines: ["BOTANY", "MYCOLOGY"] },
    ],
  });

  console.log("→ Autores DEMO");
  const authors: Record<string, { id: string; givenName: string; familyName: string }> = {};
  for (const a of demoAuthors) {
    authors[a.key] = await prisma.author.create({
      data: {
        slug: slugify(`${a.givenName} ${a.familyName}`),
        givenName: a.givenName,
        familyName: a.familyName,
        orcid: makeDemoOrcid(a.n),
        email: `${slugify(a.familyName)}@demo.humboldtiana.example`,
        affiliation: a.affiliation,
        country: a.country,
        biography: a.biography,
        isDemo: true,
        userId: "userKey" in a && a.userKey ? users[a.userKey].id : undefined,
      },
    });
  }

  console.log("→ Volumen y números DEMO");
  const vol1 = await prisma.volume.create({ data: { number: 1, year: 2027, isDemo: true } });
  const issues = {
    1: await prisma.issue.create({
      data: {
        volumeId: vol1.id, number: 1, year: 2027, status: "PUBLISHED", publishedAt: d("2027-03-15"), isDemo: true,
        title: "Exploraciones en los Andes y la Amazonía",
        description: "Número inaugural de DEMOSTRACIÓN. Reúne contribuciones ficticias en taxonomía, botánica, micología y biogeografía que ilustran los tipos de artículo de la revista.",
        coverImage: "/illustrations/cover-v1n1.jpg", coverCaption: "Portada: perfil altitudinal andino y biodiversidad neotropical (ilustración naturalista).",
        doi: buildIssueDoi({ year: 2027, volume: 1, issue: 1, prefix: DOI_PREFIX }), doiIsExample: true,
      },
    }),
    2: await prisma.issue.create({
      data: {
        volumeId: vol1.id, number: 2, year: 2027, status: "PUBLISHED", publishedAt: d("2027-09-15"), isDemo: true,
        title: "Gradientes, interacciones y colecciones",
        description: "Segundo número de DEMOSTRACIÓN, con estudios ficticios de zoología, historia natural, entomología y nomenclatura botánica.",
        coverImage: "/illustrations/cover-v1n2.jpg", coverCaption: "Portada: colibrí andino, puya, rana de lluvia y mariposa morfo (ilustración naturalista).",
        doi: buildIssueDoi({ year: 2027, volume: 1, issue: 2, prefix: DOI_PREFIX }), doiIsExample: true,
      },
    }),
  };
  await prisma.issue.create({
    data: { volumeId: vol1.id, number: 3, year: 2027, status: "DRAFT", isDemo: true, title: "Número en preparación (DEMO)", coverImage: "/illustrations/cover-v1n1.jpg" },
  });

  console.log("→ Árbol taxonómico");
  const taxonIds: Record<string, string> = {};
  for (const t of taxa) {
    const created = await prisma.taxon.create({
      data: {
        scientificName: t.name, rank: t.rank, authorship: t.authorship, commonName: t.common, description: t.description,
        distribution: t.distribution, imageUrl: t.image, imageCredit: t.image ? "Lámina naturalista de HUMBOLDTIANA" : undefined,
        parentId: t.parent ? taxonIds[t.parent] : undefined, isDemo: !!t.demo,
      },
    });
    taxonIds[t.key] = created.id;
  }

  console.log("→ Artículos publicados DEMO y sus manuscritos");
  let seq = 0;
  const seqInIssue: Record<number, number> = { 1: 0, 2: 0 };
  for (const a of articles) {
    seq++;
    seqInIssue[a.issue]++;
    const code = formatManuscriptCode(2027, seq);
    const corresponding = a.authors.find((x) => x.corresponding) ?? a.authors[0];
    const submitter = corresponding.key === "valdeoro" ? users.author.id : users.author.id;
    const manuscript = await prisma.manuscript.create({
      data: {
        code, title: a.title, type: a.type as ArticleType, abstract: a.abstract, keywords: a.keywords, disciplines: a.disciplines as Discipline[],
        authorsData: a.authors.map((x) => {
          const au = demoAuthors.find((p) => p.key === x.key)!;
          return { name: `${au.givenName} ${au.familyName}`, affiliation: au.affiliation, orcid: makeDemoOrcid(au.n), email: `${slugify(au.familyName)}@demo.humboldtiana.example`, corresponding: !!x.corresponding };
        }),
        conflicts: a.conflicts, funding: a.funding, dataAvailability: a.dataAvailability, status: "PUBLISHED", currentVersion: 2, round: 2, isDemo: true,
        submittedAt: d(a.dates.received), submittedById: submitter, handlingEditorId: users.editor.id,
      },
    });
    const timeline: [ManuscriptStatus | null, ManuscriptStatus, string][] = [
      [null, "SUBMITTED", a.dates.received],
      ["SUBMITTED", "EDITORIAL_EVALUATION", a.dates.received],
      ["EDITORIAL_EVALUATION", "UNDER_REVIEW", a.dates.received],
      ["UNDER_REVIEW", "MINOR_REVISION", a.dates.revised],
      ["MINOR_REVISION", "UNDER_REVIEW", a.dates.revised],
      ["UNDER_REVIEW", "ACCEPTED", a.dates.accepted],
      ["ACCEPTED", "PROOFREADING", a.dates.accepted],
      ["PROOFREADING", "PUBLISHED", a.dates.published],
    ];
    await prisma.manuscriptStatusEvent.createMany({
      data: timeline.map(([from, to, date], i) => ({ manuscriptId: manuscript.id, fromStatus: from, toStatus: to, actorId: users.editor.id, createdAt: addDays(d(date), i * 0.01) })),
    });
    await prisma.review.createMany({
      data: [
        { manuscriptId: manuscript.id, reviewerId: users.reviewer.id, round: 1, status: "SUBMITTED", recommendation: "MINOR_REVISION", commentsToAuthor: "Informe DEMO: el manuscrito es claro; se sugieren mejoras menores en la discusión.", invitedAt: addDays(d(a.dates.received), 5), respondedAt: addDays(d(a.dates.received), 7), submittedAt: addDays(d(a.dates.received), 30), isDemo: true },
        { manuscriptId: manuscript.id, reviewerId: users.reviewer2.id, round: 1, status: "SUBMITTED", recommendation: "ACCEPT", commentsToAuthor: "Informe DEMO: contribución sólida y bien documentada.", invitedAt: addDays(d(a.dates.received), 5), respondedAt: addDays(d(a.dates.received), 6), submittedAt: addDays(d(a.dates.received), 28), isDemo: true },
      ],
    });
    await prisma.editorialDecision.createMany({
      data: [
        { manuscriptId: manuscript.id, editorId: users.editor.id, decision: "MINOR_REVISION", round: 1, letter: "Carta DEMO: se solicitan revisiones menores según los informes adjuntos.", createdAt: d(a.dates.revised) },
        { manuscriptId: manuscript.id, editorId: users.chief.id, decision: "ACCEPT", round: 2, letter: "Carta DEMO: el manuscrito ha sido aceptado para su publicación.", createdAt: d(a.dates.accepted) },
      ],
    });
    await prisma.manuscriptRevision.create({
      data: { manuscriptId: manuscript.id, version: 2, responseLetter: "Respuesta DEMO a los revisores: se atendieron todos los comentarios.", submittedById: submitter, createdAt: d(a.dates.revised) },
    });
    const msFile = await storeFile("demo/manuscripts", `${code}-v1.pdf`, await placeholderPdf(a.title, code, "Manuscrito v1"));
    await prisma.storedFile.create({ data: { ...msFile, kind: "MANUSCRIPT", manuscriptId: manuscript.id, uploadedById: submitter } });

    const issue = issues[a.issue];
    const doi = buildArticleDoi({ year: 2027, volume: 1, issue: a.issue, sequence: seqInIssue[a.issue], prefix: DOI_PREFIX });
    const article = await prisma.article.create({
      data: {
        slug: a.slug, title: a.title, titleEn: a.titleEn, type: a.type as ArticleType, status: "PUBLISHED",
        disciplines: a.disciplines as Discipline[], abstract: a.abstract, abstractEn: a.abstractEn, keywords: a.keywords, keywordsEn: a.keywordsEn,
        regions: a.regions, body: a.sections, issueId: issue.id, orderInIssue: seqInIssue[a.issue], firstPage: a.pages[0], lastPage: a.pages[1],
        doi, doiIsExample: true, url: `/articulos/${a.slug}`,
        receivedAt: d(a.dates.received), revisedAt: d(a.dates.revised), acceptedAt: d(a.dates.accepted), publishedAt: d(a.dates.published),
        funding: a.funding, conflicts: a.conflicts, contributions: a.contributions, dataAvailability: a.dataAvailability, acknowledgements: a.acknowledgements,
        correspondingEmail: `${slugify(demoAuthors.find((p) => p.key === corresponding.key)!.familyName)}@demo.humboldtiana.example`,
        manuscriptId: manuscript.id, isDemo: true,
        views: 120 + seq * 37, downloads: 40 + seq * 11,
        authors: {
          create: a.authors.map((x, i) => ({
            authorId: authors[x.key].id, order: i + 1, isCorresponding: !!x.corresponding,
            affiliation: demoAuthors.find((p) => p.key === x.key)!.affiliation, creditRoles: x.credit,
          })),
        },
        figures: { create: a.figures.map((f, i) => ({ label: f.label, caption: f.caption, imageUrl: f.image, altText: f.alt, credit: f.image.startsWith("/illustrations/") ? "Lámina naturalista HUMBOLDTIANA" : "Ilustración DEMO", order: i })) },
        tables: { create: a.tables.map((t, i) => ({ label: t.label, caption: t.caption, columns: t.columns, rows: t.rows, notes: t.notes, order: i })) },
        references: { create: a.references.map((r, i) => ({ order: i + 1, text: r.text, doi: "doi" in r ? r.doi : undefined })) },
        supplementary: { create: a.supplementary.map((s) => ({ label: s.label, description: s.description, format: s.format })) },
        taxa: { create: a.taxa.map((t) => ({ taxonId: taxonIds[t.key], role: t.role })) },
      },
    });
    const locIds: Record<string, string> = {};
    for (const l of a.localities) {
      const loc = await prisma.locality.create({
        data: {
          name: l.name, kind: l.kind, country: l.country, region: l.region, latitude: l.lat, longitude: l.lon, elevationM: l.elev,
          description: l.description, geometry: l.geometry ? (l.geometry as object) : undefined, articleId: article.id, isDemo: true,
        },
      });
      locIds[l.key] = loc.id;
    }
    for (const r of a.records) {
      await prisma.speciesRecord.create({
        data: {
          taxonId: taxonIds[r.taxon], localityId: locIds[r.locality], articleId: article.id, eventDate: d(r.date),
          basisOfRecord: r.basis ?? "PreservedSpecimen", individualCount: r.count, catalogNumber: r.catalog, recordedBy: r.recordedBy,
          institutionCode: r.catalog?.split(" ")[0], isDemo: true,
        },
      });
    }
    // Texto de búsqueda
    const authorNames = a.authors.map((x) => { const p = demoAuthors.find((q) => q.key === x.key)!; return `${p.givenName} ${p.familyName}`; });
    const text = [a.title, a.titleEn, a.abstract, a.abstractEn, ...a.keywords, ...a.keywordsEn, ...a.regions, ...authorNames,
      ...a.taxa.map((t) => taxa.find((x) => x.key === t.key)!.name), ...a.localities.map((l) => `${l.name} ${l.region} ${l.country}`)].join(" \n ");
    await prisma.article.update({ where: { id: article.id }, data: { searchText: normalizeForSearch(text) } });
  }

  console.log("→ Manuscritos DEMO en el flujo editorial");
  for (const w of workflowManuscripts) {
    seq++;
    const code = formatManuscriptCode(2027, seq);
    const submittedAt = new Date(Date.UTC(2027, w.month - 1, 3 + (seq % 20), 12));
    const ms = await prisma.manuscript.create({
      data: {
        code, title: w.title, type: w.type as ArticleType, disciplines: [...w.disciplines] as Discipline[],
        abstract: "Resumen DEMO de un manuscrito ficticio en evaluación. Este texto ilustra el contenido que los autores envían a través del formulario.",
        keywords: ["DEMO", "biodiversidad", "Neotrópico"],
        authorsData: [
          { name: "Mariana Valdeoro", affiliation: demoAuthors[0].affiliation, orcid: makeDemoOrcid(1), email: "autor@demo.humboldtiana.example", corresponding: true },
          { name: "Joaquín Ilaquita Barreda", affiliation: demoAuthors[3].affiliation, orcid: makeDemoOrcid(4), email: "", corresponding: false },
        ],
        coverLetter: "Carta de presentación DEMO.",
        conflicts: "Los autores (DEMO) declaran no tener conflictos de interés.", funding: "DEMO: sin financiación.",
        dataAvailability: "DEMO: datos disponibles en un repositorio público tras la aceptación.",
        status: w.status as ManuscriptStatus, isDemo: true, submittedAt, submittedById: users.author.id,
        handlingEditorId: w.status === "SUBMITTED" ? null : users.editor.id,
        round: w.status === "MAJOR_REVISION" || w.status === "MINOR_REVISION" ? 1 : 1,
      },
    });
    const path_: ManuscriptStatus[] = ["SUBMITTED"];
    const order: ManuscriptStatus[] = ["EDITORIAL_EVALUATION", "UNDER_REVIEW"];
    if (w.status !== "SUBMITTED") {
      for (const s of order) { path_.push(s); if (s === w.status) break; }
      if (["MAJOR_REVISION", "MINOR_REVISION", "ACCEPTED", "PROOFREADING"].includes(w.status)) {
        if (w.status === "PROOFREADING") path_.push("ACCEPTED", "PROOFREADING");
        else path_.push(w.status as ManuscriptStatus);
      }
      if (w.status === "REJECTED") path_.push("REJECTED");
    }
    await prisma.manuscriptStatusEvent.createMany({
      data: path_.map((s, i) => ({ manuscriptId: ms.id, fromStatus: i ? path_[i - 1] : null, toStatus: s, actorId: i ? users.editor.id : users.author.id, createdAt: addDays(submittedAt, i * 9) })),
    });
    const file = await storeFile("demo/manuscripts", `${code}-v1.pdf`, await placeholderPdf(w.title, code, "Manuscrito v1"));
    await prisma.storedFile.create({ data: { ...file, kind: "MANUSCRIPT", manuscriptId: ms.id, uploadedById: users.author.id } });

    if (w.status === "UNDER_REVIEW") {
      await prisma.review.createMany({
        data: [
          { manuscriptId: ms.id, reviewerId: users.reviewer.id, status: "ACCEPTED", invitedAt: addDays(submittedAt, 18), respondedAt: addDays(submittedAt, 19), dueAt: addDays(submittedAt, 40), isDemo: true },
          { manuscriptId: ms.id, reviewerId: users.reviewer2.id, status: "INVITED", invitedAt: addDays(submittedAt, 18), dueAt: addDays(submittedAt, 40), isDemo: true },
        ],
      });
    }
    if (["MAJOR_REVISION", "MINOR_REVISION", "ACCEPTED", "PROOFREADING", "REJECTED"].includes(w.status)) {
      const rec = w.status === "MAJOR_REVISION" ? "MAJOR_REVISION" : w.status === "MINOR_REVISION" ? "MINOR_REVISION" : w.status === "REJECTED" ? "REJECT" : "ACCEPT";
      await prisma.review.createMany({
        data: [
          { manuscriptId: ms.id, reviewerId: users.reviewer.id, status: "SUBMITTED", recommendation: rec, commentsToAuthor: "Informe DEMO para los autores.", commentsToEditor: "Comentario DEMO confidencial para el editor.", invitedAt: addDays(submittedAt, 18), respondedAt: addDays(submittedAt, 19), submittedAt: addDays(submittedAt, 35), isDemo: true },
          { manuscriptId: ms.id, reviewerId: users.reviewer2.id, status: "SUBMITTED", recommendation: rec, commentsToAuthor: "Segundo informe DEMO.", invitedAt: addDays(submittedAt, 18), respondedAt: addDays(submittedAt, 20), submittedAt: addDays(submittedAt, 38), isDemo: true },
        ],
      });
      const decision = w.status === "REJECTED" ? "REJECT" : w.status === "MAJOR_REVISION" ? "MAJOR_REVISION" : w.status === "MINOR_REVISION" ? "MINOR_REVISION" : "ACCEPT";
      await prisma.editorialDecision.create({
        data: { manuscriptId: ms.id, editorId: users.editor.id, decision, round: 1, letter: "Carta de decisión DEMO basada en los informes de revisión.", createdAt: addDays(submittedAt, 40) },
      });
    }
  }
  await prisma.manuscriptSequence.create({ data: { year: 2027, last: seq } });

  console.log("→ Políticas, consejo editorial y mensajes");
  await prisma.policy.createMany({ data: policies.map((p, i) => ({ ...p, order: i })) });
  await prisma.editorialBoardMember.createMany({
    data: demoBoard.map((b, i) => ({
      name: b.name, position: b.position, affiliation: b.affiliation, country: b.country, order: i,
      isDemo: b.userKey !== null, userId: b.userKey ? users[b.userKey].id : null,
    })),
  });
  await prisma.contactMessage.create({
    data: { name: "Visitante DEMO", email: "visitante@demo.humboldtiana.example", subject: "Consulta DEMO sobre el envío", message: "Mensaje de ejemplo recibido desde el formulario de contacto." },
  });
  await prisma.notification.createMany({
    data: [
      { userId: users.chief.id, title: "Manuscrito listo para publicación", body: "HUMB-2027-0016 está en Corrección de pruebas y listo para asignarse a un número.", href: "/panel/manuscritos" },
      { userId: users.editor.id, title: "Invitación de revisión pendiente", body: "Un revisor asignado aún no ha respondido a la invitación de evaluación.", href: "/panel/manuscritos" },
      { userId: users.reviewer.id, title: "Revisión asignada", body: "Tiene un manuscrito asignado para evaluación por pares doble ciego.", href: "/panel/revisiones" },
      { userId: users.author.id, title: "Decisión editorial registrada", body: "Revise los informes anónimos y envíe su versión corregida desde Mis manuscritos.", href: "/panel/manuscritos" },
    ],
  });

  const counts = {
    usuarios: await prisma.user.count(), autores: await prisma.author.count(), artículos: await prisma.article.count(),
    manuscritos: await prisma.manuscript.count(), taxones: await prisma.taxon.count(), localidades: await prisma.locality.count(),
    registros: await prisma.speciesRecord.count(), políticas: await prisma.policy.count(),
  };
  console.log("✔ Seed DEMO completado:", counts);
  if (demoAccountsActive) console.log(`  Contraseña de todas las cuentas DEMO: ${DEMO_PASSWORD}`);
  else console.log("  Cuentas DEMO desactivadas (DEMO_ACCOUNTS_ACTIVE=true para habilitarlas).");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
