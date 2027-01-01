// Looking for something with nothing typed: the page says what to type, and not as the line is only opened. It needs no
// browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { lookingFor } from "../src/choosing.ts";
import type { Looking } from "../src/choosing-seen.ts";

// canon:cyhzyr — Matter
test("a line that was only opened says nothing, and one pressed with nothing typed says what to type", () => {
  const says = (empty: boolean): boolean => {
    const looking: Looking = { slot: "listed", words: "", document: null, name: null, empty };
    const given = { slot: "listed", label: "screen.find.look", looking, look: () => {}, found: undefined } as const;
    const keys: readonly string[] = keysIn(lookingFor({ ...given, all: () => ({ offered: [], isWhole: true }) }));
    return keys.includes("screen.find.look-words-needed");
  };
  assert.deepEqual([says(false), says(true)], [false, true]);
});
