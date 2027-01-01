// An act that the office undid, as a published case tells it: by the office's own words, and never as the rule followed.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, together } from "@civicsmith/ui-shell";
import { undoingShown } from "../src/about.ts";

const read = (page: number, words: string) => ({
  passage: { document: "a".repeat(64), extent: { kind: "pdf-page", ref: `page ${page + 1}`, page } },
  words,
  text: "own",
});
const [SHOWS, DATED] = [read(1, "The contract is canceled."), read(0, "7 April 2026")];
const keys = (dated: typeof DATED) =>
  keysIn(together(...undoingShown({ materials: null }, { on: "2026-04-07", shows: SHOWS, dated } as never))).filter(
    (key) => key.startsWith("screen.published.outcome-"),
  );
const at = (...names: readonly string[]) => names.map((name) => `screen.published.outcome-${name}`);

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("what shows an act undone stands with its day, once where one place gives both, and with what that doesn't say", () => {
  assert.deepEqual(keys(DATED), at("undone_by", "undone_dated", "undone_is_not"));
  assert.deepEqual(keys(SHOWS), at("undone_by", "undone_is_not"));
});
