// The archive file that goes along with a document cut from it, in the list of the documents that the case carries.
import assert from "node:assert/strict";
import test from "node:test";
import { at, copy, evidence } from "./a-draft.ts";

const paper = (container: string | null) => ({
  ...{ sha256: "a".repeat(64), document: "INFO-1", title: null, is: "document", source: null },
  travels: { as: "whole", container },
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("whoever prepares a case is told where an archive file goes along with a document, and nowhere else", () => {
  const isTold = (container: string | null) => {
    const facts = evidence({ materials: [paper(container)] });
    return at({ copy: copy({ copy: { evidence: { facts, undrawn: [] } } }) }).keys.includes(
      "screen.published.archive-goes",
    );
  };
  assert.deepEqual([isTold("b".repeat(64)), isTold(null)], [true, false]);
});
