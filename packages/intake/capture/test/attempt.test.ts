import assert from "node:assert/strict";
import { test } from "node:test";
import { attemptToTell, type Tried } from "../src/life.ts";
import type { RequestRow, UntoldLook } from "../src/tables.ts";

type Named = { readonly look: string; readonly held?: true };
const [now, met] = [{ look: "this call" }, { look: "what it met" }] as readonly Named[] as [Named, Named];
const [asked, held] = [{ look: "asked before" }, { look: "held before", held: true }] as readonly Named[] as [
  Named,
  Named,
];
const [UNASKED, HELD_NOW] = [
  { ...now, held: true },
  { ...met, held: true },
] as const;

/** Every case: what the call at it says, at a step that asks the source or at one that goes on with what was fetched,
 *  and the one to tell where nobody is owed an earlier attempt, where an earlier one asked, and where it was held. */
const CASES: readonly (readonly [
  string,
  Tried,
  RequestRow["step"],
  Named | null,
  ...(readonly [Named | null, Named, Named]),
])[] = [
  // Nothing is said of it: it may have asked.
  ["is at its source", {}, "fetch", now, now, now, now],
  ["is at its rendering", {}, "render", now, now, now, now],
  ["goes on with what was fetched", {}, "file", now, now, asked, held],
  ["is none", {}, "fetch", null, null, asked, held],
  // Nor of one that was cut off, but its own look says that an archive answered it in the source's place.
  ["left no word once an archive had answered it", {}, "fetch", UNASKED, null, asked, held],
  // It asked, and what it met is known.
  ["failed at its source", { met: met as never }, "fetch", now, met, met, met],
  ["was held after it had asked", { mayHaveAsked: true, met: met as never }, "render", now, met, met, met],
  // It asked nobody.
  ["was held before it asked", { mayHaveAsked: false, met: met as never }, "fetch", now, HELD_NOW, asked, HELD_NOW],
  ["asks nobody, and goes on with what was fetched", { mayHaveAsked: false }, "file", now, now, asked, held],
  ["had no right to ask", { mayHaveAsked: false, met: null }, "fetch", now, null, asked, held],
];

// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
test("the attempt to tell of is the last that may have asked, and one held back only where there is none", () => {
  for (const [name, tried, step, trying, ...tells] of CASES)
    for (const [n, untold] of [null, asked, held].entries()) {
      const row = { step, trying, untold } as unknown as Pick<RequestRow, "step" | "trying" | "untold">;
      const told: UntoldLook | null = attemptToTell(row, tried);
      assert.deepEqual(told, tells[n], `one that ${name}, after ${untold?.look ?? "none"}`);
    }
});
