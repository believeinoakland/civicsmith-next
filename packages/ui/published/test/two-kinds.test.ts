// The two kinds of content of a case, as its page tells them apart: what is stated as fact, and what is somebody's own.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, together } from "@civicsmith/ui-shell";
import { accountOf } from "../src/about.ts";
import { account } from "../src/cites.ts";

const NONE = { findings: null, chain: null, materials: null };
const said = (as: "fact" | "opinion" | "question" | "own_reason", text = "It met.") => ({
  ...{ text, as },
  cites: [{ to: "level", level: "internet" }] as const,
});

// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
test("what isn't stated as fact stands apart behind what it is, and speaks of what it cites", () => {
  assert.ok(!keysIn(account(NONE, [said("fact")])).includes("screen.published.speaks-of"));
  const keys = keysIn(account(NONE, [said("fact"), said("opinion"), said("question"), said("own_reason")]));
  const [cite] = keys;
  const own = (as: string) => [`screen.published.mark-${as}`, "screen.published.speaks-of", cite];
  assert.deepEqual(keys, [cite, ...own("opinion"), ...own("question"), ...own("own_reason")]);
});

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
test("a published case says whose its opinions are and that the marking was confirmed, and a draft doesn't", () => {
  const draft = keysIn(together(accountOf(NONE)));
  assert.deepEqual(draft, ["screen.published.kinds-two"]);
  const published = keysIn(together(accountOf({ ...NONE, publisher: { level: "team" } })));
  assert.ok(
    published.includes("screen.published.kinds-whose") && published.includes("screen.published.kinds-confirmed"),
  );
});
