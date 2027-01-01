// What a list says of a later state of a document's figures: nothing where nobody has read a figure in it.
import assert from "node:assert/strict";
import test from "node:test";
import * as interpretation from "@civicsmith/intake-interpretation";
import type { BroughtIn } from "@civicsmith/intake-review";
import { keysIn, misnamed } from "@civicsmith/ui-shell";
import { type Brought, besideLater, isUntold, STATED } from "../src/later.ts";

type Stated = Extract<Brought["each"][number], { readonly is: "read" }>["value"]["items"][number];
const [COUNT, PHOTO] = ["INFO-1" as BroughtIn["document"], "INFO-2" as BroughtIn["document"]];
const brought = (document: BroughtIn["document"], later: BroughtIn["later"]): BroughtIn => ({
  ...{ document, why: later === null ? "cannot_be_told" : "none_needed", reasons: [], later },
});
const stated = (holds: Stated["holds"], withdrawn: Stated["withdrawn"] = null): Stated => ({
  stated: "READ-1" as Stated["stated"],
  document: COUNT,
  by: "ana" as Stated["by"],
  at: "2026-10-04T16:12:00.000Z" as Stated["at"],
  ...{ holds, from: null, justification: null, withdrawn },
});
const read = (...items: readonly Stated[]) => ({ is: "read", value: { items, next: null } }) as const;

test("the op by which it is known is its owner's", () => {
  assert.deepEqual(
    misnamed({ statedReadings: STATED }, interpretation as unknown as Parameters<typeof misnamed>[1]),
    [],
  );
});

// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that a later state can't be told is said only of a document in which somebody read figures", () => {
  const says = (given: Brought["given"], each: Brought["each"], document: string): boolean => {
    const one = given.find((told) => told?.document === document) ?? assert.fail(document);
    const view = besideLater(one, isUntold({ given, each }, document));
    return view !== null && (keysIn(view) as readonly string[]).includes("screen.find.later-untold");
  };
  const both = [brought(PHOTO, null), null, brought(COUNT, null)];
  const figures = stated({ of: "data", data: [] });
  // Each answer stands for the document at its place among those that can't be told.
  assert.deepEqual(
    [PHOTO, COUNT].map((one) => says(both, [read(), read(figures)], one)),
    [false, true],
  );
  const alone = (answer: Brought["each"][number]) => says([brought(COUNT, null)], [answer], COUNT);
  const back = stated(figures.holds, { at: figures.at, reason: "It was of another count." });
  assert.deepEqual([alone(read(stated({ of: "names", names: [] }))), alone(read(back))], [false, false]);
  assert.deepEqual([alone({ is: "waiting" }), alone({ is: "unreached" })], [false, true]);
  // More was stated than one answer holds, so that there is no figure among it can't be told.
  assert.equal(alone({ is: "read", value: { items: [], next: "more" } }), true);
  assert.equal(says([brought(COUNT, [])], [], COUNT), false);
});
