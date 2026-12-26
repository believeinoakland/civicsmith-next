// Which meeting each expected day names, whatever order the meetings are read in: they are read by id, which is chance.
import assert from "node:assert/strict";
import { test } from "node:test";
import { nameMeetings } from "../src/naming.ts";

type Meeting = {
  readonly id: string;
  readonly held: Readonly<Record<string, string>>;
  readonly left: readonly string[];
};

/** What each day names, and the meetings that none does, the meetings read in the order given. */
function read(expected: readonly (readonly [string, string])[], meetings: readonly Meeting[]) {
  const { named, placed } = nameMeetings(
    expected.map(([day, zone]) => ({ day, zone })),
    meetings,
    {
      heldOn: (one, zone) => one.held[zone] ?? null,
      daysLeft: (one) => one.left,
      rank: (one) => (one.left.length === 0 ? 0 : 1),
    },
  );
  return [named.map((one) => one && [one.meeting.id, one.held]), meetings.filter((one) => !placed.has(one))];
}

// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:aat24v — How far events reach: six rungs
test("a meeting held on an expected day is left unnamed only where the days can't name it beside the others", () => {
  const bothWays = (days: readonly (readonly [string, string])[], pair: readonly Meeting[], named: unknown) => {
    assert.deepEqual(read(days, pair), [named, []]);
    assert.deepEqual(read(days, pair.toReversed()), [named, []]);
  };
  const moved = { id: "moved", held: { UTC: "10" }, left: ["03"] };
  const movedBack = { id: "moved back", held: { UTC: "10" }, left: ["11"] };
  bothWays(
    [
      ["03", "UTC"],
      ["10", "UTC"],
    ],
    [moved, movedBack],
    [
      ["moved", false],
      ["moved back", true],
    ],
  );
  const morning = { id: "morning", held: { "America/Los_Angeles": "08", UTC: "08" }, left: [] };
  const evening = { id: "evening", held: { "America/Los_Angeles": "08", UTC: "09" }, left: [] };
  bothWays(
    [
      ["08", "America/Los_Angeles"],
      ["09", "UTC"],
    ],
    [morning, evening],
    [
      ["morning", true],
      ["evening", true],
    ],
  );
});
