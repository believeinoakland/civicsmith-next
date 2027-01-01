// What the address of a document that was removed for good says. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import type { Answer } from "../src/ops.ts";
import { AT, BROUGHT, drawn, yes } from "./drawing.ts";

const UNKNOWN: Reading<never> = { is: "refused", refusal: { code: "document_unknown" }, op: null };
const opened = (wentForGood: Reading<never>) => drawn(BROUGHT, { readings: { document: UNKNOWN, wentForGood } });
const act: Answer<"removalTold">["act"] = { by: "fay", ground: "confidential" } as Answer<"removalTold">["act"];

// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("whoever could see a document reads who removed it, when and why, and anybody else that there is none", () => {
  const told = opened(yes({ document: BROUGHT.document, at: AT, act }));
  assert.ok(told.keys.includes("screen.inbox.removed-by") && told.keys.includes(codeWord("store", "confidential")));
  assert.ok(told.text.includes("fay") && told.text.includes(AT));
  // Where the record has the removal and not its act, neither is guessed.
  const bare = opened(yes({ document: BROUGHT.document, at: AT, act: null }));
  assert.ok(bare.keys.includes("screen.document.removed") && !bare.keys.includes("screen.inbox.removed-by"));
  const untold = opened(UNKNOWN);
  assert.ok(!untold.keys.includes("screen.document.removed") && !untold.keys.includes("screen.inbox.removed-by"));
});
