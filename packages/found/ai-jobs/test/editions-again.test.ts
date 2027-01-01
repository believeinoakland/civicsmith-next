// What is asked once more of two editions that fit one message, and what a member is told where no answer came. The replies are
// written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Document, twoEditions } from "../contract.ts";
import { drive } from "./driven.ts";
import { HANDED } from "./pin.ts";

const edition = (id: string, sentences: readonly string[]): Document => ({ id, title: "", text: sentences.join(" ") });
const matter = (first: readonly string[], second: readonly string[]) =>
  twoEditions(HANDED, { first: edition("a", first), second: edition("b", second) });
const GONE = { stands: "none", otherwise: "gone" };
const HALL = "The hall is old.";

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a sentence beside its likest stands, is gone, or has no label where no answer came", () => {
  const [WAS, NOW] = ["The fee is $5 a day.", "The fee is $7 a day."];
  const made = matter([HALL, WAS], [HALL, NOW]);
  const open = [null, null, NOW, null, null, ["not_compared"]];
  for (const [first, second, expected, ...faults] of [
    [GONE, { stands: "F2", otherwise: "nothing" }, ["worded", NOW, null, null, WAS, []]],
    [GONE, GONE, ["gone", null, null, "new", null, []]],
    [GONE, undefined, open, "not_compared"],
    [undefined, undefined, open, "not_reached"],
  ] as const) {
    const { result } = drive(made, (_, { list }) => {
      const one = list === "first" ? first : second;
      return one === undefined ? undefined : { E2: one };
    });
    const [fee, now] = [result.first[1], result.second[1]];
    assert.ok(fee !== undefined && now !== undefined);
    assert.deepEqual(
      [
        ...[fee.label, fee.as?.text ?? null, fee.near?.text ?? null],
        ...[now.label, now.of?.text ?? null, now.faults.map(({ code }) => code)],
      ],
      expected,
    );
    assert.deepEqual(
      fee.faults.map(({ code }) => code),
      faults,
    );
    // What the program itself finds stands wherever there are two sentences.
    assert.deepEqual(fee.differ, fee.label === "gone" ? null : [{ was: "$5", now: "$7", marks: ["number"] }]);
  }
});

test("of 21 sentences that are to be asked about once more the least like has no room, and isn't said to be gone", () => {
  const numbers = Array.from({ length: 21 }, (_, n) => n + 1);
  const made = matter(
    numbers.map((n) => `Room r${n} holds a${n} b${n} c${n}.`),
    numbers.map((n) => `Room r${n} holds a${n} ${n === 1 ? "y1" : `b${n}`} z${n}.`),
  );
  const { sent, result } = drive(made, ({ said }) =>
    Object.fromEntries([...said.matchAll(/^E\d+/gm)].map(([at]) => [at, GONE])),
  );
  assert.deepEqual(
    sent.filter(({ list }) => list === "second").map(({ said }) => /^E\d+/m.exec(said)?.[0]),
    numbers.slice(1).map((n) => `E${n}`),
  );
  assert.deepEqual(
    result.first.map(({ label, near }) => [label, near?.text ?? null]),
    numbers.map((n) => (n === 1 ? [null, "Room r1 holds a1 y1 z1."] : ["gone", null])),
  );
  assert.deepEqual(
    result.first[0]?.faults.map(({ code }) => code),
    ["not_compared"],
  );
  assert.ok(result.second.every(({ label }) => label === null));
});

test("two sentences that each say by themselves that one line stands for them are both told of the other", () => {
  const [nine, sharp, ten] = [
    "The pool opens at nine daily.",
    "The pool opens at nine sharp.",
    "The pool opens at ten daily.",
  ];
  const { second, result } = drive(matter([nine, sharp], [ten]), (_, { list, place }) =>
    list === "first" ? { E1: GONE, E2: GONE } : { [`E${place + 1}`]: { stands: "F1", otherwise: "nothing" } },
  );
  assert.equal(second.length, 2);
  assert.deepEqual(
    result.first.map(({ label, faults }) => [label, faults.map(({ code, quotes }) => [code, quotes[0]?.text])]),
    [1, 2].map(() => ["worded", [["contradicts_itself", ten]]]),
  );
  assert.equal(result.second[0]?.of?.text, nine);
});

test("no word of a reply reaches a member but as the AI's own, and what it calls nothing is marked all the same", () => {
  const made = matter(
    [HALL, "The fee is $5 a day.", "Dogs may enter.", "Cats sleep."],
    [HALL, "The fee is $7 a day.", "Dogs shall enter.", "Owls hoot."],
  );
  const { result } = drive(made, () => ({
    E2: { stands: "none", otherwise: "Zebra now $7." },
    E3: { stands: "F3", otherwise: "nothing" },
    E4: { stands: "F4", otherwise: "Zebra." },
    left_open: { E2: "Zebra asks." },
  }));
  const [, fee, dogs, cats] = result.first;
  assert.deepEqual([fee?.open, cats?.otherwise], [{ byAi: "Zebra asks." }, { byAi: "Zebra." }]);
  assert.doesNotMatch(
    JSON.stringify(result, (name, value) => (name === "byAi" ? null : value)),
    /Zebra/,
  );
  assert.deepEqual(
    [dogs?.otherwise, dogs?.differ],
    ["nothing", [{ was: "may", now: "shall", marks: ["may_or_must"] }]],
  );
});
