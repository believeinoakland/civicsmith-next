// Whether the words cited name anybody of some names, by which a paper is told to be an office's own: one word of a name is
// enough, a day names nobody, and a word that may stand there in another way is told as neither.
import assert from "node:assert/strict";
import { test } from "node:test";
import { heldView } from "@civicsmith/found-recognisers";
import { hasOneOf } from "../src/in-text.ts";

const view = heldView();
const BOTH = ["City Clerk", "Juana Ruiz"];

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("the words of a passage name somebody, name nobody, hold nothing but a day, or don't tell", () => {
  const cases = [
    [BOTH, "12 March 2026", "day_alone"],
    [[], "Tuesday, March 12, 2026", "day_alone"],
    [BOTH, "Tuesday 03/12/2026", "day_alone"],
    [BOTH, "March 2026", "day_alone"],
    [BOTH, "Signed, the Clerk, 12 March 2026", "one"],
    [BOTH, "J. Ruiz", "one"],
    [["Juana M\u00fcller"], "Mueller, 12 March 2026", "one"],
    [BOTH, "Signed J. R., 12 March", null],
    [BOTH, "Dated: March 12, 2026", "none"],
    [["Department of Works"], "the 12th of March", "none"],
    [["Department of Parks"], "Works Dept., 12 March", null],
    [["Commissioner of Finance"], "The Comm'r, 12 March 2026", null],
    [["Department of Public Works"], "DPW, 12 March 2026", null],
    [["Board of Works"], "Of the Committee, 12 March 2026", "none"],
    [BOTH, "\u041e\u043b\u044c\u0433\u0430 \u041e\u0440\u043b\u043e\u0432\u0430, 12 March 2026", null],
    [[], "Signed by Tobias Fenn", null],
  ] as const;
  for (const [names, words, has] of cases)
    assert.equal(hasOneOf({ pieces: [words], isWhole: true }, names, view), has, `${names.join(", ")}: ${words}`);
  assert.equal(hasOneOf({ pieces: ["12 March 2026"], isWhole: false }, BOTH, view), null, "it wasn't read whole");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a month is neither a name nor a shortened one, and a form of address shortens none", () => {
  const cases = [
    [["Mayor"], "Dated 12 May 2026", "none"],
    [["City Manager"], "Dated Mar. 12, 2026", "none"],
    [["Appraiser"], "Dated Apr. 3, 2026", "none"],
    [["Juana Ruiz"], "Dated Jan. 3, 2026", "none"],
    [["Mayor"], "Mr. Fenn wrote on 12 May 2026", "none"],
    [["Mayor"], "Received at 5:00 P.M. on 12 May 2026", "none"],
    // The month may be all that stands there of the name.
    [["April Jones"], "Dated April 3, 2026", null],
    [["April Jones"], "Signed April Jones, April 3, 2026", "one"],
  ] as const;
  for (const [names, words, has] of cases)
    assert.equal(hasOneOf({ pieces: [words], isWhole: true }, names, view), has, `${names.join(", ")}: ${words}`);
});
