import { test } from "node:test";
import assert from "node:assert/strict";
import { PIPELINE, TRANSITIONS, DECISION_TO_STATUS, canTransition, pipelineStep, AUTHOR_TIMELINE } from "../src/lib/workflow";
import { buildArticleDoi, isValidDoiSyntax } from "../src/lib/doi";
import { formatManuscriptCode } from "../src/lib/manuscript-code";

test("el flujo principal avanza en el orden definido", () => {
  assert.ok(canTransition("SUBMITTED", "EDITORIAL_EVALUATION"));
  assert.ok(canTransition("EDITORIAL_EVALUATION", "UNDER_REVIEW"));
  assert.ok(canTransition("UNDER_REVIEW", "MINOR_REVISION"));
  assert.ok(canTransition("ACCEPTED", "PROOFREADING"));
  assert.ok(canTransition("PROOFREADING", "PUBLISHED"));
  assert.ok(canTransition("PUBLISHED", "ARCHIVED"));
  assert.ok(!canTransition("SUBMITTED", "PUBLISHED"));
  assert.deepEqual(TRANSITIONS.ARCHIVED, []);
});

test("cada decisión editorial lleva a un estado alcanzable", () => {
  for (const [d, s] of Object.entries(DECISION_TO_STATUS)) {
    if (d === "DESK_REJECT") continue;
    assert.ok(canTransition("UNDER_REVIEW", s), `${d} → ${s}`);
  }
});

test("la línea de tiempo del autor cubre todos los pasos del flujo", () => {
  for (const s of PIPELINE) assert.ok(pipelineStep(s) >= 0 && pipelineStep(s) < AUTHOR_TIMELINE.length);
  assert.equal(pipelineStep("REJECTED"), -1);
});

test("códigos de manuscrito y DOI de ejemplo", () => {
  assert.equal(formatManuscriptCode(2027, 1), "HUMB-2027-0001");
  const doi = buildArticleDoi({ prefix: "10.XXXX", year: 2027, volume: 1, issue: 1, sequence: 3 });
  assert.equal(doi, "10.XXXX/humboldtiana.2027.1.1.003");
  assert.ok(isValidDoiSyntax(doi));
});
