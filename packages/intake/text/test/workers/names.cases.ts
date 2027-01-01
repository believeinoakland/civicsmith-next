// The names in a place, a part's element and an item's: which are certainly none of the document's, and where that can't
// be told.

import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import { casesObject } from "@civicsmith/workers-test/cases";
import { nameOutside } from "../../contract.ts";
import { landed, madeOf, para, part, unit, unread } from "./office.ts";
import { CUT, one, readOf } from "./one.ts";
import { value } from "./world.ts";

const HEADER = "word/header1.xml";
const NOTES = "word/footnotes.xml";
const OWN = "she confessed";
const header = (element: string) => part(element, HEADER);
const facts = { container: "word-processing", paragraphs: 1, parts: ["word/document.xml", NOTES, HEADER] } as const;
const units = [
  unit(0, para(0), "a"),
  unit(1, part("footnote 1"), "a note", { kind: "footnote" }),
  unit(2, header("Fees note"), "fees"),
  unit(3, header("Long note, part 1"), "x "),
  unit(4, header("Long note, part 2"), "y"),
];
const item = (more: object) =>
  ({
    kind: "envelope",
    ref: "x",
    item: "comment",
    part: "word/comments.xml",
    at: null,
    name: null,
    n: 0,
    ...more,
  }) as Extent;
const core = (name: string) => item({ item: "core-property", part: "docProps/core.xml", name });
/** What is said against the names in a place of the document: the field and its value, `null` for nothing. */
const against =
  ({ w, document }: Awaited<ReturnType<typeof one>>) =>
  (place: Extent) => {
    const outside = nameOutside(w.text, document, place);
    return outside === null ? null : [outside.field, outside.value, outside.figure];
  };

export const Cases = casesObject({
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a name that a part read whole doesn't have is none of the document's, and one of its own, or of its reader's, is":
    async (state, env) => {
      const r = await one(state, env);
      const links = [{ partition: "refused", url: "x", from: header(" Old link ") }];
      const told = [unread({ textLost: false, part: HEADER, at: header("A chart") })];
      landed(r, "docx", { units, lists: { links, unread: told }, facts });
      const says = against(r);
      for (const words of [OWN, ` ${OWN} `, "Fees note, part Jane Doe", "Fees note #Jane", "link"])
        assert.deepEqual(says(header(words)), ["element", words, null], words);
      assert.deepEqual(says(part(OWN)), ["element", OWN, null]);
      // Its own, a run of it or another alike that isn't there, which hold no words, and one that the reading cut.
      for (const name of [
        "Fees note",
        " Fees note ",
        "Fees note, part 9",
        "Fees note #3",
        "Long note",
        "Long note, part 2",
      ])
        assert.equal(says(header(name)), null, name);
      for (const place of [part("footnote 99"), header(HEADER), header("section 1 header"), header(" Old link ")])
        assert.equal(says(place), null, JSON.stringify(place));
      assert.equal(says(header("A chart")), null);
      assert.equal(says(para(7)), null);

      assert.deepEqual(says(item({ name: "Jane" })), ["name", "Jane", null]);
      assert.deepEqual(says(core("Jane Doe lives")), ["name", "Jane Doe lives", null]);
      for (const place of [item({}), item({ n: 7 }), core("creator")]) assert.equal(says(place), null);
    },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "where no list of parts is held a part's own name and a numbered one tell nothing of a part without words": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    landed(r, "docx", { units, facts: { ...facts, parts: null } });
    const says = against(r);
    for (const name of ["Jane Doe", "footnote 1"])
      assert.deepEqual(says(part(name, "Jane Doe")), ["element", name, null], name);
    // A part that gave words is the document's own, and may have a note without any.
    for (const name of ["footnote 1", "footnote 99"]) assert.equal(says(part(name)), null, name);
    assert.deepEqual(says(part(OWN)), ["element", OWN, null]);
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:8ghvb1 — Undetermined is a first-class answer
  "no name is judged where the reading can't tell: under way, with something lost there, or cut short": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const says = against(r);
    assert.equal(says(header(OWN)), null);
    const first = value(r.begin("first"));
    const lacking = madeOf("docx", { units, lists: { unread: [unread({ part: HEADER })] }, facts });
    r.whole(first, lacking.piece);
    for (const place of [header(OWN), item({ name: "Jane" })]) assert.equal(says(place), null);
    value(r.end(first, lacking.finished));
    assert.equal(says(header(OWN)), null);
    assert.deepEqual(says(part(OWN)), ["element", OWN, null], "what was lost stands in another part");

    const again = value(r.begin("whole"));
    const { piece, finished } = madeOf("docx", { units, facts });
    r.whole(again, piece);
    assert.equal(value(r.end(again, { ...finished, cut: CUT })).took, true);
    assert.equal(says(part(OWN)), null);
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "no part of a PDF has a name, so each is refused": async (state, env) => {
    const says = against(await readOf(state, env, ["the minutes"]));
    assert.deepEqual(says(part("footnote 1")), ["part", NOTES, null]);
    assert.deepEqual(says(item({})), ["part", "word/comments.xml", null]);
  },
});
