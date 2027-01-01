// What an edition's signed text still tells of a document that is deleted from it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CaseRule } from "@civicsmith/slice-case-document";
import { staysOf } from "../src/deleting.ts";

const CONTRACT = sha256("the contract");
const MINUTES = sha256("the minutes");
const entry = (one: Sha256Hex, title: string | null) =>
  ({ sha256: one, title, travels: { as: "whole", container: null } }) as const;
const read = {
  passage: { document: CONTRACT, extent: { kind: "document", ref: "all of it" } },
  words: "3 March",
  text: "own",
} as const;
const rule: CaseRule = {
  norm: "LAW-2026-0001-contracts" as Id<string>,
  title: "Contracts",
  citedAs: "Code, section 12",
  portion: "a",
  words: "No contract is signed before the council approves it.",
  heldIn: [],
  inForce: { answer: "in_force", because: "its own text" },
  binding: { answer: "binds", body: "the city", because: "it is the city's own law" },
  list: { list: "contracts", version: 3, sha256: sha256("the list") },
  part: null,
  questions: [],
  stands: { inForce: { reads: "yes" }, binds: { reads: "yes" }, overriding: [], laws: {} },
  answers: [],
  leftOut: [],
  by: {
    place: { profile: "port-ellery", sha256: sha256("the place") },
    corrected: [],
    level: "city",
    act: { first: "2026-03-03", last: "2026-03-03" },
    actShownBy: [read],
    dated: [],
  },
  worked: {
    method: "civicsmith-outcome/1",
    list: "contracts",
    version: 3,
    states: { is: "not_followed", restsOn: ["in_force"], bothWays: [], compares: null },
    stood: [],
    reads: [],
  },
  reaches: [],
  says: "The rule was not followed.",
  rows: [],
};

// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:8ghvb1 — Undetermined is a first-class answer
test("an owner is told which outcomes rest on a document, and never that nothing of it was found", () => {
  const edition = {
    materials: [entry(CONTRACT, "The contract"), entry(MINUTES, null)],
    determinations: [{ rules: [rule] }],
  };
  assert.deepEqual(staysOf(edition, new Set([CONTRACT])), {
    ownWords: "readable",
    titled: true,
    rules: [{ citedAs: "Code, section 12", portion: "a" }],
  });
  assert.deepEqual(staysOf(edition, new Set([MINUTES])), { ownWords: "untold", titled: false, rules: [] });
});
