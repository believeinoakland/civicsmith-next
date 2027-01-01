// Why something laid before a question isn't counted, as the public page tells it.
import assert from "node:assert/strict";
import test from "node:test";
import type { NotReadCode } from "@civicsmith/found-rule-questions";
import { keysIn, together } from "@civicsmith/ui-shell";
import { countedAs } from "../src/rules.ts";

const keys = (why: NotReadCode, id = "laid-1") =>
  keysIn(together(...countedAs({ gave: [{ by: "laid-1", why, sentences: [] }], outranked: [] }, id)));
const as = (name: string) => [`screen.published.rule-not_counted-${name}`];

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
test("a paper that isn't counted is told by why, and never by who gave it nor that nobody said so", () => {
  assert.deepEqual(keys("says_nothing"), as("says_nothing"));
  for (const why of ["not_from_body", "handing_unsaid", "handing_unagreed"] as const)
    assert.deepEqual(keys(why), as("not_from_body"), why);
  assert.deepEqual(keys("other_day"), as("days"));
  assert.deepEqual(keys("words_unknown"), as("unsettled"));
  assert.deepEqual(keys("other_day", "laid-2"), []);
});
