// What a question's basis says of a passage whose document was removed for good. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { valueOf } from "../src/parts.ts";
import { takenBack } from "../src/seen.ts";
import { type Leg, wantedFor } from "../src/targets.ts";
import { AT, asked, drawn, leg, naming, read, yes } from "./given.ts";

const UNKNOWN: Reading<never> = { is: "refused", refusal: { code: "document_unknown" }, op: null };
const GONE = leg("1", { conditions: [{ what: "gone", since: AT, move: null }] });
const keysOf = (legs: readonly object[]) => wantedFor(legs as readonly Leg[], []).map(({ key }) => key);

// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a passage whose document went says who removed it and why to whoever could see it, and else what it said", () => {
  // The passage, its document, and the removal, in the order they are asked.
  const removal = { document: "INFO-1", at: AT, act: { by: "fay", ground: "confidential" } };
  const shown = (third: Reading<never>) =>
    drawn({ readings: { ...read(), question: naming(asked({}, [GONE]), [UNKNOWN, UNKNOWN, third]) } });
  const told = shown(yes({ of: "removal", removal }));
  assert.ok(told.says("screen.inbox.removed-by") && told.says(codeWord("store", "confidential")));
  assert.ok(told.text.includes("fay") && !told.says("screen.question.unread-refused"));
  const untold = shown(UNKNOWN);
  assert.ok(untold.says("screen.question.unread-refused") && !untold.says("screen.inbox.removed-by"));
});

test("a removal is asked only of a passage that is there no more, and never of one that was taken back", () => {
  const key = valueOf("removal", "INFO-1");
  assert.deepEqual(keysOf([GONE])[2], key);
  assert.ok(!keysOf([leg("1")]).includes(key));
  const { target } = leg("1");
  const acts = { items: [{ did: "leg_withdrawn", leg: "1", target }] } as unknown as Parameters<typeof takenBack>[0];
  assert.equal(keysOf(takenBack(acts)).includes(key), false);
});
