// What an owner puts back into a case's timeline where two events that were left out are one since.
import assert from "node:assert/strict";
import test from "node:test";
import { eventsBack } from "../src/case-timeline.ts";

/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;

// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
test("an event that is left out under two ids is put back under both, and what else is left out stays", () => {
  const words: Parameters<typeof eventsBack>[0] = [
    { key: id("a"), event: id("EVT-1") },
    { key: id("b"), event: id("EVT-2") },
    { key: id("c"), event: id("EVT-3") },
    { key: id("d"), event: { unseen: true } },
  ];
  const back = eventsBack(words, { event: id("EVT-1"), also: [id("EVT-2")], stands: "named" });
  assert.deepEqual(back, [{ key: "c" }, { key: "d" }]);
});
