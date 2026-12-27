// What an act is called, and what moved of a norm's list since a look: both by what they are given alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { actCalled } from "../contract.ts";
import { answersStirred } from "../src/answers.ts";

// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
test("an act is called by its day as the event gives it, and by none that would be read as the day and isn't", () => {
  const called = (value: string | null) =>
    actCalled({ kind: "signing", when: value === null ? null : { value } } as never);
  for (const [given, of] of [
    ["2026-03-10T19:00", " of 2026-03-10"],
    ["2026-03-10", " of 2026-03-10"],
    ["2026-03", " of 2026-03"],
    ["2026-03-10/2026-03-12", " of 2026-03-10 to 2026-03-12"],
    ["2026-03-10/..", ""],
    ["2026-03-10~", ""],
    ["2026-21", ""],
    [null, ""],
  ] as const)
    assert.equal(called(given), `A signing${of}`, String(given));
});

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a corrected list stirs whoever looked by the one before it, and tells nobody from whom something is withheld", () => {
  const pin = JSON.stringify({ had: 1, list: { list: "a-list", version: 1 }, unread: [], told: true });
  const read = (version: number, over: object = {}) =>
    ({ had: [{}], answers: [], shows: { by: { list: "a-list", version } }, withheld: false, ...over }) as never;
  assert.deepEqual(answersStirred(read(1), pin), []);
  assert.deepEqual(answersStirred(read(2), pin), ["list_corrected"]);
  assert.deepEqual(answersStirred(read(2, { withheld: true }), pin), []);
  assert.deepEqual(answersStirred(read(2, { shows: { none: "no_list" } }), pin), []);
});
