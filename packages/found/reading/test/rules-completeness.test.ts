import assert from "node:assert/strict";
import { test } from "node:test";
import type { Counters } from "../contract.ts";
import { completenessOf, unreadStands } from "../src/rules/completeness.ts";

const c = (o: Partial<Counters> = {}): Counters => ({ written: 0, skipped: 0, owed: 0, failed: 0, ...o });
const ended = { more: false, refused: false };

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a reading is whole only when nothing follows and nothing was left out, owed or failed", () => {
  assert.equal(completenessOf(c({ written: 3 }), ended), "whole");
  assert.equal(completenessOf(c({ written: 3 }), { more: true, refused: false }), "partial");
  for (const left of [{ owed: 1 }, { skipped: 1 }, { failed: 1 }]) {
    assert.equal(completenessOf(c({ written: 3, ...left }), ended), "partial");
    assert.equal(completenessOf(c(left), ended), "partial", "a scan nobody read is not a document of no text");
  }
  assert.equal(completenessOf(c(), { more: false, refused: true }), "stated");
  assert.equal(completenessOf(c(), ended), "none");
});

// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
test("a page a worker did not reach, refused, or read with another engine is owed, as is one whose file was not given; one read to nothing is not", () => {
  const owed = Object.entries(unreadStands).flatMap(([why, stands]) => (stands === "owed" ? [why] : []));
  const ocr = ["engine-differs", "no-ocr-worker", "not-reached", "refused", "worker-failed"];
  assert.deepEqual(owed.sort(), ["engine-differs", "file-unavailable", ...ocr.slice(1), "pdf-worker-failed"].sort());
});
