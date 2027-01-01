// What is shown of two editions, and what comes of a matter that several messages ask about. The replies are written here: no AI
// is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Document, twoEditions } from "../contract.ts";
import { drive } from "./driven.ts";
import { HANDED } from "./pin.ts";

const edition = (id: string, sentences: readonly string[]): Document => ({ id, title: "", text: sentences.join(" ") });
/** So many sentences, each by its number. */
const halls = (many: number, wordOf: (n: number) => string): readonly string[] =>
  Array.from({ length: many }, (_, n) => `Hall ${n + 1} ${wordOf(n + 1)}.`);
const jobsOf = (isChanged: (n: number) => boolean) => {
  const both = (word: string) => halls(400, (n) => (isChanged(n) ? word : "is open"));
  const made = twoEditions(HANDED, { first: edition("a", both("closes")), second: edition("b", both("opens")) });
  assert.ok(made.ok);
  return made.jobs;
};

test("only what is near a change is shown, and each of 90 is asked about once, in parts that have room for it", () => {
  const [job, ...others] = jobsOf((n) => n === 200 || n === 300);
  assert.ok(job !== undefined && others.length === 0);
  const near = (letter: string, n: number, word: string) =>
    [`${letter}${n - 1} = Hall ${n - 1} is open.`, `${letter}${n} Hall ${n} ${word}.`].concat(
      `${letter}${n + 1} = Hall ${n + 1} is open.`,
      "...",
    );
  const second = ["P2", "...", ...near("F", 200, "opens"), ...near("F", 300, "opens")].join("\n");
  const first = ["P1", "...", ...near("E", 200, "closes")];
  assert.ok(job.asks(null).endsWith([...first, ...near("E", 300, "closes"), "", second].join("\n")));
  // What is asked again by itself leaves out the other changes of the first edition alone.
  const again = job.asks({ ids: ["E200"], way: "narrow", best: new Map() });
  assert.ok(again.endsWith([...first, "", second].join("\n")));

  const parts = jobsOf((n) => n % 4 === 2 && n < 360);
  assert.ok(parts.length > 1);
  assert.deepEqual(
    parts.flatMap(({ elements }) => elements.map(({ id }) => id)),
    Array.from({ length: 90 }, (_, n) => `E${n * 4 + 2}`),
  );
  for (const part of parts)
    for (const page of part.asks(null).split("\n\nP2\n")) assert.ok((page.match(/^[EF]\d+ /gm) ?? []).length <= 120);
});

const RAIN = "It rains.";
/** 130 sentences, each worded otherwise, and a last one that only the second edition has: the first part asks about 119 and is
 *  shown one of the second edition more, the other about the rest. */
const APART = twoEditions(HANDED, {
  first: edition(
    "a",
    halls(130, () => "closes"),
  ),
  second: edition("b", [...halls(130, () => "opens"), RAIN]),
});
type Said = { readonly stands: string; readonly otherwise: string };
const as = (n: number): Said => ({ stands: `F${n}`, otherwise: "nothing" });
const GONE: Said = { stands: "none", otherwise: "gone" };
type Row = readonly [
  /** What the first list says other than that each of the second stands for that of the same number. */
  first: { readonly [id: string]: Said },
  /** The reply to each message of the second list; `undefined` where none comes. */
  second: readonly ({ readonly [id: string]: Said } | undefined)[],
  /** Of some sentences of the first edition: the label, the number of `as` or `near`, and the faults. */
  told: { readonly [n: number]: readonly [string | null, number | null, ...string[]] },
  /** The sentences of the second edition that are new, and those of which it isn't known. */
  isNew: readonly number[],
  isOpen: readonly number[],
  /** The part of the first list to which no reply comes. */
  fails?: number,
];
const OPEN = "not_compared";
const FROM_120 = Array.from({ length: 12 }, (_, n) => 120 + n);
const ROWS: readonly Row[] = [
  // Two parts claim one. What was shown to E119 again is denied by it, and is new.
  [{ E119: as(120) }, [{ E119: GONE, E120: as(120) }], { 119: ["gone", null], 120: ["worded", 120] }, [119, 131], []],
  // What only the first message showed isn't: nobody asked E5 about it again.
  [{ E5: as(120) }, [{ E5: GONE, E120: as(120) }], { 5: [null, 5, OPEN], 120: ["worded", 120] }, [131], [5]],
  // Both give it up. That it is new would be said against two answers, and nobody asked E120 again about the last one.
  [{ E119: as(120) }, [{ E119: GONE, E120: GONE }], { 119: ["gone", null], 120: [null, 120, OPEN] }, [119], [120, 131]],
  // None stands for it: the likest by itself, and then what its part didn't show.
  [{ E5: GONE }, [{ E5: GONE }, { E5: GONE }], { 5: ["gone", null] }, [5, 131], []],
  [{ E5: GONE }, [{ E5: GONE }, undefined], { 5: [null, 5, OPEN] }, [], [5, 131]],
  // Two answers name two: the one beside the likest stands, and the other isn't said to be new.
  [{ E5: GONE }, [{ E5: as(5) }, { E5: as(131) }], { 5: ["worded", 5] }, [], [131]],
  // A part without a reply: nothing is gone or new.
  [{ E5: GONE }, [], { 5: [null, 5, OPEN], 120: [null, 120, "not_reached"] }, [], [5, ...FROM_120], 1],
];
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("what lies between parts is asked about once more, and nothing is gone or new that an answer leaves open", () => {
  const asked = (said: string) => [...said.matchAll(/^E\d+/gm)].map(([at]) => at);
  for (const [row, [first, second, told, isNew, isOpen, fails]] of ROWS.entries()) {
    const { result, ...came } = drive(APART, ({ said }, { list, place }) => {
      if (list === "second") return second[place];
      return place === fails
        ? undefined
        : Object.fromEntries(asked(said).map((at) => [at, first[at] ?? as(Number(at.slice(1)))]));
    });
    assert.deepEqual([came.first.length, came.second.length], [2, second.length], `row ${row}`);
    const numberOf = (from: number | undefined): number | null => {
      const n = result.second.findIndex(({ quote }) => quote.from === from);
      return n < 0 ? null : n + 1;
    };
    for (const [n, expected] of Object.entries(told)) {
      const one = result.first[Number(n) - 1];
      const beside = one?.as ?? one?.near;
      assert.deepEqual(
        [one?.label, numberOf(beside?.from), ...(one?.faults.map(({ code }) => code) ?? [])],
        expected,
        `row ${row}`,
      );
    }
    const those = result.second.map(({ label, faults }) => label ?? faults[0]?.code);
    const numbersOf = (word: string) => those.flatMap((one, n) => (one === word ? [n + 1] : []));
    assert.deepEqual([numbersOf("new"), numbersOf(OPEN)], [isNew, isOpen], `row ${row}`);
  }
});
