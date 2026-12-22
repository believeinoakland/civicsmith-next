import assert from "node:assert/strict";
import { test } from "node:test";
import type { TeamSlug } from "@civicsmith/kernel-grammar";
import { pairDigest, projectDigest, readWeek, rootAt, SEAL_DEPTH, weekStatement, workDigest } from "../contract.ts";
import { hash, sealed, treeOf, value } from "./support.ts";

const [A, B, C] = [hash("a"), hash("b"), hash("c")];

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
test("a line's digest covers its record, how it is named and its salt, and nothing else the value carries", () => {
  const [line] = sealed(1).work;
  const { place: _, ...bare } = line;
  const want = hash(
    `civicsmith-seal-work/1\n{"as":"itself","record":"DOC-2026-0001-meeting-minutes","salt":"${line.salt}"}`,
  );
  assert.equal(workDigest(bare), want);
  assert.equal(workDigest(line), want);
  assert.notEqual(workDigest({ ...bare, as: "cited" }), want);
});

test("a project's digest covers its id, its root and its salt, and nothing else the value carries", () => {
  const { project } = sealed(1);
  const { place: _, ...bare } = project;
  const want = hash(
    `civicsmith-seal-project/1\n{"project":"${project.project}","root":"${project.root}","salt":"${project.salt}"}`,
  );
  assert.equal(projectDigest(bare), want);
  assert.equal(projectDigest(project), want);
});

test("a pair's digest depends on which stands on the left", () => {
  assert.equal(pairDigest(A, B), hash(`civicsmith-seal-pair/1\n${A}${B}`));
  assert.notEqual(pairDigest(A, B), pairDigest(B, A));
});

test("a place's lowest bit says the side at the line's own level, and each next bit the side one level up", () => {
  assert.equal(rootAt(A, { at: 0b00, beside: [B, C] }), pairDigest(pairDigest(A, B), C));
  assert.equal(rootAt(A, { at: 0b01, beside: [B, C] }), pairDigest(pairDigest(B, A), C));
  assert.equal(rootAt(A, { at: 0b10, beside: [B, C] }), pairDigest(C, pairDigest(A, B)));
});

// canon:m3nb22 — A count is a disclosure
test("one line and many reach their root in trees of one depth, from the first place to the last", () => {
  assert.equal(SEAL_DEPTH, 24);
  const digests = new Map([0, 1, 4_242_424, 2 ** 24 - 2, 2 ** 24 - 1].map((at) => [at, hash(`line ${at}`)]));
  const many = treeOf(digests, "many");
  for (const [at, digest] of digests) {
    const place = many.places.get(at);
    assert.ok(place);
    assert.equal(place.beside.length, SEAL_DEPTH);
    assert.equal(rootAt(digest, place), many.root, `place ${at}`);
  }
  const one = treeOf(new Map([[6, A]]), "one");
  const place = one.places.get(6);
  assert.ok(place);
  assert.equal(place.beside.length, SEAL_DEPTH);
  assert.equal(rootAt(A, place), one.root);
});

// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
test("the timestamped text is the format, the team, the week and the root, each on a line of its own", () => {
  assert.equal(
    weekStatement("example-team" as TeamSlug, value(readWeek("2026-W51")), A),
    `civicsmith-weekly-seal/1\nexample-team\n2026-W51\n${A}\n`,
  );
});
