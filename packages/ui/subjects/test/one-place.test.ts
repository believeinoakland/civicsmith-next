// Two parts of a document outside its body that are told by one name are two places, and one place under two names is one.
import assert from "node:assert/strict";
import test from "node:test";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { keysIn, type Reading, type View } from "@civicsmith/ui-shell";
import { isOnePlace, placed, type Words, wordsSaid } from "../src/parts.ts";

const header = (part: string, ref = "part") => ({ kind: "doc-part", ref, part, element: part });
const [FIRST, SECOND] = [header("word/header1.xml"), header("word/header2.xml")];
const citing = (extent: object) => ({ document: "INFO-1", extent }) as unknown as CitedPassage;

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("a place is the same by its fields and not by the name it is told by", () => {
  assert.ok(!isOnePlace(FIRST, SECOND));
  assert.ok(isOnePlace(FIRST, header("word/header1.xml", "word/header1.xml")));
  assert.ok(isOnePlace({ kind: "pdf-page", page: 2, ref: "page 3" }, { ref: "p. 3", page: 2, kind: "pdf-page" }));
});

// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
test("that a place couldn't be checked, and that only its first words are shown, is said of that place alone", () => {
  const why = { within: "undetermined", level: "part_list", why: "extents_not_recorded" };
  const untold = [{ ...citing(SECOND), ...why }] as unknown as Parameters<typeof placed>[1];
  assert.ok(!("unchecked" in placed(citing(FIRST), untold)));
  assert.deepEqual((placed(citing(SECOND), untold) as { readonly unchecked?: object }).unchecked, why);
  const says = (place: object): readonly string[] => {
    const words = { is: "read", value: { items: [{ text: "Draft", place }] } } as unknown as Reading<Words>;
    return keysIn(wordsSaid(citing(FIRST), words) as View);
  };
  assert.ok(!says(header("word/header1.xml", "word/header1.xml")).includes("screen.subject.words-begin"));
  assert.ok(says(SECOND).includes("screen.subject.words-begin"));
});
