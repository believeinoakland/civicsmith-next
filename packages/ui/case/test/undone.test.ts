// The document by which a case says that the office undid the act, in the list of the documents that the case carries.
import assert from "node:assert/strict";
import test from "node:test";
import { at, copy, determined, evidence } from "./a-draft.ts";

const [LETTER, LEASE] = ["a".repeat(64), "b".repeat(64)];
const paper = (sha256: string | undefined, document: string) => ({
  ...{ sha256, document, title: null, is: "document", travels: { as: "whole" }, source: null },
});
const read = { passage: { document: LETTER, extent: { kind: "pdf-page", ref: "page 1", page: 0 } }, words: "Canceled" };
const outcome = (is: string) => ({
  ...{ is, on: "2026-04-07", says: "It was canceled", breach: { determination: 0, norm: 0 }, shows: read, dated: read },
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
test("beside the document that shows an act undone it stands that it does, and beside no other", () => {
  const listed = (materials: readonly object[], outcomes: readonly object[]) => {
    const facts = evidence({ materials, outcomes, determinations: determined({ none: "held_back" }) });
    return at({ copy: copy({ copy: { evidence: { facts, undrawn: [] } } }) });
  };
  const all = [paper(LETTER, "INFO-1"), paper(LEASE, "INFO-2")];
  const count = ({ keys }: ReturnType<typeof listed>) =>
    keys.filter((key) => key === "screen.case.document-undoing").length;
  assert.equal(count(listed(all, [outcome("undone")])), 1);
  assert.equal(count(listed(all.slice(1), [outcome("undone")])), 0);
  assert.equal(count(listed(all, [])), 0);
});
