// What an owner is told, and nobody else, of where a covered copy may still tell what it covers.
import assert from "node:assert/strict";
import test from "node:test";
import type { CoveredCopy } from "@civicsmith/slice-renditions";
import { at, copy as copyOfDraft, evidence, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

const PAPER = {
  ...{ sha256: "c".repeat(64), document: "INFO-1", title: "The lease", is: "document", source: null },
  travels: { as: "covered_copy", copy: "a".repeat(64), covered: ["home_address"], leftOut: [] },
};
const looking = {
  ...{ document: "INFO-1", from: "documents", marks: null, over: null, stood: null, page: null, on: [], missing: null },
};
const shown = {
  ...{ document: "INFO-1", shown: "x", found: [], marked: [], lists: null, unread: [], unheaded: [] },
  ...{ readsStreets: true, notLookedThrough: null, holds: null, checked: null, publicBy: null, cannot: null },
};

// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
// canon:8ghvb1 — Undetermined is a first-class answer
test("where something covered can still be read in the copy is told to owners alone, and that it isn't known is never nothing", () => {
  const says = (who: "owner" | "joined", stillShown: CoveredCopy["stillShown"]) => {
    const copy: Omit<CoveredCopy, "digest"> = {
      ...{ bytes: 9, format: "docx", covered: ["home_address"], stillShown },
      ...{ leftOut: [], unsought: [], unread: [], followed: [] },
    };
    const home = yes({ ...shown, copy: { ...copy, digest: "a".repeat(64) } });
    const facts = evidence({ materials: [PAPER] });
    const drawn = copyOfDraft({ copy: { evidence: { facts, undrawn: [] } } });
    const { keys } = at({ standing: standing(who), copy: drawn, home }, { looking });
    assert.ok(keys.includes("screen.case.home-copy"), "the copy is drawn");
    return keys.filter((key) => key.startsWith("screen.case.home-copy-still"));
  };
  const place = { kind: "pdf-page", ref: "page 2", page: 1 } as const;
  assert.deepEqual(says("owner", [place]), ["screen.case.home-copy-still"]);
  assert.deepEqual(says("owner", null), ["screen.case.home-copy-still-unknown"]);
  assert.deepEqual([says("owner", []), says("joined", [place]), says("joined", null)], [[], [], []]);
});
