import { test } from "node:test";
import assert from "node:assert/strict";
import { toAPA, toBibTeX, toRIS, toVancouver, type CitationData } from "../src/lib/citation";

const c: CitationData = {
  id: "x", title: "Una nueva especie de escarabajo [DEMO]", year: 2027, journal: "HUMBOLDTIANA",
  authors: [{ givenName: "Mariana", familyName: "Valdeoro" }, { givenName: "Nayra", familyName: "Condemaita Huarcaya" }],
  volume: 1, issue: 2, firstPage: 83, lastPage: 104, doi: "10.XXXX/humboldtiana.2027.1.2.001",
};

test("APA 7 incluye autores, año, volumen(número), páginas y DOI", () => {
  const s = toAPA(c);
  assert.match(s, /Valdeoro, M\./);
  assert.match(s, /\(2027\)/);
  assert.match(s, /1\(2\)/);
  assert.match(s, /83.104/);
  assert.match(s, /https:\/\/doi\.org\/10\.XXXX\/humboldtiana\.2027\.1\.2\.001/);
});

test("Vancouver, BibTeX y RIS producen sus campos clave", () => {
  assert.match(toVancouver(c), /Valdeoro M/);
  const bib = toBibTeX(c);
  assert.match(bib, /^@article\{/);
  assert.match(bib, /doi\s*=\s*\{10\.XXXX/);
  const ris = toRIS(c);
  assert.match(ris, /^TY {2}- JOUR/m);
  assert.match(ris, /^ER {2}-/m);
});
