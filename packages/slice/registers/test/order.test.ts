// The tables walked, and the order of files, in plain Node: what each file says of a row by where it stands.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Did, historyOf, STANDS, TOLD, until } from "../src/history.ts";
import { placesOf } from "../src/order.ts";
import { KEPT_MOVES } from "../src/state.ts";

const same = (a: number, b: number): boolean => a === b;

// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
test("the same files have the same places in whatever order they were brought in", () => {
  const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
  const dates = {
    month: { value: "2024-05", precision: "edtf", zone: "UTC" } as const,
    early: day("2024-04-02"),
    within: day("2024-05-14"),
    late: "2024-07-01T09:00:00.250Z",
    later: "2024-07-01T09:00:00.750Z",
    unknown: null,
  };
  const names = Object.keys(dates) as (keyof typeof dates)[];
  const placed = (order: readonly (keyof typeof dates)[]) => {
    const places = placesOf(order.map((name, n) => ({ n, on: dates[name] })));
    return Object.fromEntries(order.map((name, n) => [name, places.get(n)]));
  };
  const expected = { month: null, early: 1, within: 2, late: 3, later: 4, unknown: null };
  for (let turn = 0; turn < names.length; turn += 1) {
    const order = [...names.slice(turn), ...names.slice(0, turn)];
    assert.deepEqual(placed(order), expected, order.join());
    assert.deepEqual(placed(order.reverse()), expected, order.join());
  }
  // Of two of the very same date the first brought in has the place.
  assert.deepEqual(
    [
      ...placesOf([
        { n: 4, on: day("2024-05-14") },
        { n: 3, on: day("2024-05-14") },
      ]),
    ],
    [
      [4, null],
      [3, 1],
    ],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a row stands by every file in order, and each line of the tables is met", () => {
  const world = new Map<number, number | null>([
    [1, 1],
    [2, 2],
    [3, 3],
    [4, null],
  ]);
  const says = (dids: readonly (Did | null)[], texts: readonly (number | null)[]) =>
    dids.flatMap((did, at) =>
      did === null ? [] : [{ file: at + 1, did, text: did === "reads" ? (texts[at] ?? null) : null }],
    );
  const stands = (dids: readonly (Did | null)[], texts: readonly (number | null)[]) =>
    historyOf(says(dids, texts), world, same);
  for (const [from, tos] of Object.entries(STANDS))
    for (const [did, to] of Object.entries(tos)) {
      const first = from === "stands" ? "reads" : (from as Did);
      assert.equal(stands([first, did as Did], [10, 10]).standing, to, `${from}, then ${did}`);
      assert.equal(
        TOLD[from as keyof typeof TOLD][from as keyof typeof TOLD],
        null,
        "a row that stays as it was tells nothing",
      );
    }
  // An earlier file changes neither what is shown nor how the row stands; one read otherwise is a version in its place.
  const between = stands(["reads", "reads", "reads"], [10, 11, 10]);
  assert.deepEqual(
    between.runs.map(({ text, from, order }) => [text, from, order]),
    [
      [10, 3, "last"],
      [11, 2, "earlier"],
      [10, 1, "earlier"],
    ],
  );
  // The first in order that has it so is the one it is told from, and a row that came back is no other version.
  assert.deepEqual(stands(["reads", "gone", "reads"], [10, null, 10]).runs, [{ text: 10, from: 1, order: "last" }]);
  // One out of order stands beside the others where it reads otherwise.
  const beside = stands(["reads", null, null, "reads"], [10, null, null, 12]);
  assert.deepEqual(
    beside.runs.map(({ order }) => order),
    ["last", "out_of_order"],
  );
  assert.deepEqual(
    stands([null, null, null, "reads"], [null, null, null, 12]).runs.map(({ order }) => order),
    ["out_of_order"],
  );
  // What a reading found otherwise and hasn't kept is said by nobody yet.
  assert.deepEqual(until(says(["reads", "unkept"], [10, null]), world, null), {
    did: "reads",
    text: 10,
    standing: "stands",
  });
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("a kept file has a way out of every state but gone, and each leads to one there is", () => {
  for (const [from, moves] of Object.entries(KEPT_MOVES)) {
    assert.equal(Object.keys(moves).length === 0, from === "gone");
    for (const to of Object.values(moves)) assert.ok(Object.hasOwn(KEPT_MOVES, to), `${from} to ${to}`);
  }
});
