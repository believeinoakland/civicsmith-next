// How the words of a letter and of a template read where they have blanks.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type View } from "@civicsmith/ui-shell";
import { asItReads } from "../src/text-parts.ts";
import type { Blank } from "../src/text-seen.ts";

const WORDS = "{{team}} writes to you.\n\nAnswer to {{contact}}, on {{act}}.";
const BLANKS: readonly Blank[] = [
  { name: "team", value: "Lakeshore", from: "team" },
  { name: "contact", value: null, why: "yours_to_fill" },
  { name: "act", value: null, why: "withheld" },
];
/** What stands in marks: each is an element of its own with its text in it. */
const markedIn = (view: View): readonly string[] =>
  [...JSON.stringify(view).matchAll(/"tag":"mark".*?"text":"(.*?)"/g)].map(([, words = ""]) => words);
const unfilledIn = (view: View): number => keysIn(view).filter((key) => key === "screen.send.unfilled").length;

// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
test("what filled a blank is marked, one that is open is named, and one that is withheld isn't called open", () => {
  const letter = asItReads(WORDS, BLANKS);
  assert.ok(!JSON.stringify(letter).includes("{{"));
  assert.deepEqual(markedIn(letter), ["Lakeshore"]);
  assert.equal(unfilledIn(letter), 1);
  assert.ok(keysIn(letter).includes("screen.send.reads-filled"));
  const template = asItReads(WORDS, null);
  assert.ok(!JSON.stringify(template).includes("{{"));
  assert.equal(unfilledIn(template), 3);
  assert.ok(keysIn(template).includes("screen.send.reads-blanks"));
});
