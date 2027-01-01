// A side of a contradiction of which the case gives no words, but says why: that is told as a fact of the side, so that
// the sentence is taken for nobody's words.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CarriedSide, type CaseDocument, readCaseDocument, writeCaseDocument } from "../contract.ts";
import { ANA, caseOf, instant } from "./support.ts";

const at = { to: "leg", finding: "lease", leg: 0 } as const;
const says = "Nobody has read what stands there.";

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
test("a side without words of its own says so, and is never marked as an entered amount beside that", () => {
  const stating = (side: object): CaseDocument =>
    caseOf({
      contradictions: [
        {
          ...{ findings: ["lease"], standing: "not_shown", publisherSays: null },
          sides: [side as CarriedSide],
          acknowledged: { by: ANA, at: instant() },
        },
      ],
    });
  const text = (side: object): string => writeCaseDocument(stating(side));
  const wordless = { at, says, noWords: true };
  assert.deepEqual(readCaseDocument(text(wordless)), { ok: true, value: stating(wordless) });
  for (const [side, place] of [
    [{ at, says, noWords: false }, "contradictions[0].sides[0].noWords"],
    [{ at, says, notInText: true, noWords: true }, "contradictions[0].sides[0].noWords"],
  ] as const) {
    const read = readCaseDocument(text(side));
    assert.deepEqual(!read.ok && [read.code, "at" in read && read.at], ["case_malformed", place]);
  }
});
