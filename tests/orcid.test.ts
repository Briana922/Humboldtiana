import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidOrcid, normalizeOrcid, orcidCheckDigit, isDemoOrcid, makeDemoOrcid } from "../src/lib/orcid";

test("dígito de control ISO 7064 11,2 (ejemplo de la documentación de ORCID)", () => {
  assert.equal(orcidCheckDigit("000000021825009"), "7");
  assert.ok(isValidOrcid("0000-0002-1825-0097"));
  assert.ok(!isValidOrcid("0000-0002-1825-0098"));
});

test("normaliza URLs y formatos sin guiones", () => {
  assert.equal(normalizeOrcid("https://orcid.org/0000-0002-1825-0097"), "0000-0002-1825-0097");
  assert.equal(normalizeOrcid("0000000218250097"), "0000-0002-1825-0097");
});

test("los ORCID DEMO son válidos sintácticamente y se reconocen como DEMO", () => {
  const o = makeDemoOrcid(7);
  assert.ok(isValidOrcid(o));
  assert.ok(isDemoOrcid(o));
  assert.ok(!isDemoOrcid("0000-0002-1825-0097"));
});
