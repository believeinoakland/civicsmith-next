import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type ActsOfNumbers,
  besideEarlier,
  type EarlierNumbers,
  type GroupNumbers,
  groupsOutside,
  type ToldIn,
} from "../contract.ts";

/** Values "B 30 30": a name and its numbers; "?" is not stated. */
const values = (text: string): readonly GroupNumbers[] =>
  text.split(", ").map((one) => {
    const [name = "", ...of] = one.split(" ");
    return { is: name === "?" ? { none: "not_stated" } : { value: name }, of: of.map(Number) };
  });
const people = (all: readonly GroupNumbers[]) => all.reduce((sum, { of }) => sum + of.reduce((a, b) => a + b, 0), 0);
/** What is told, as text: those by themselves, then those joined, with "<" for fewer than ten. */
function told(text: string, of = people(values(text))): string {
  const answer = groupsOutside(values(text), of);
  if (!answer.ok) return answer.code;
  if ("notGiven" in answer.told) return answer.told.notGiven;
  const name = ({ is }: { readonly is: GroupNumbers["is"] }) => ("value" in is ? is.value : "?");
  const alone = answer.told.groups.map((one) => [name(one), ...one.of].join(" ")).join(", ");
  const { joined } = answer.told;
  if (joined === null) return alone;
  return `${alone} | ${joined.values.map((one) => name(one) + (one.fewerThanTen ? "<" : "")).join("+")} ${joined.of.join(" ")}`;
}

// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
test("a value with a number from one to nine is told together with others, and by itself with none", () => {
  const cases: readonly (readonly [string, string])[] = [
    ["W 40 50, B 10 12, C 30 0", "B 10 12, C 30 0, W 40 50"],
    ["B 4 5, W 40 50, C 30 30", "W 40 50 | B<+C 34 35"],
    ["W 40 50, C 30 30, B 4 5", "W 40 50 | B<+C 34 35"],
    // Two alike: the first by its text.
    ["B 2 2, D 30 30, C 30 30, W 40 50", "D 30 30, W 40 50 | B<+C 32 32"],
    // That C and not D was joined, as large, would tell that B is 9.
    ["B 4 5, D 30 30, C 30 30, W 40 50", "W 40 50 | B<+C+D 64 65"],
    // B and C are 9 each, since 18 is all that two of fewer than ten can be: one more is joined.
    ["B 9 0, C 9 0, D 30 20, E 40 30, W 90 90", "E 40 30, W 90 90 | B<+C<+D 48 20"],
    // Of B and E alone, B can be more things than one, but the smallest told by itself has 11: one more is joined.
    ["B 9 0, C 11 0, D 11 0, E 9 40, F 60 60, G 60 60", "D 11 0, F 60 60, G 60 60 | B<+C+E 29 40"],
    // That C and not D was joined would tell that B is 9, and with E all that count first are in one place.
    ["B 9 0, C 11 0, D 11 0, E 0 30, G 0 30", "tells_of_one"],
    // All of a number in one value, or in one and those of whom none is stated.
    ["B 0 12, W 30 0, C 30 0", "tells_of_one"],
    ["B 0 10, ? 0 10, W 30 0, C 30 0", "tells_of_one"],
    ["B 4 5, W 30 30", "tells_of_one"],
    ["B 30, B 30", "count_malformed"],
    ["B 30, W 30 1", "count_malformed"],
  ];
  assert.deepEqual(
    cases.map(([text]) => told(text)),
    cases.map(([, says]) => says),
  );
  // Twelve of B's acts are one person's.
  assert.equal(told("B 12 20, W 40 50", 111), "tells_of_one");
});

const EDITION = (edition: number): ToldIn => ({ case: "CASE-2026-0001" as ToldIn["case"], edition });
/** The acts from one number to another, all counting in one place. */
const run = (from: number, to: number, counts: number): ActsOfNumbers =>
  Array.from({ length: to - from + 1 }, (_, at) => ({ act: String(from + at), counts }));
const telling = (text: string, ...acts: readonly ActsOfNumbers[]) => ({
  acts: acts.flat(),
  told: { groups: values(text), joined: null },
});
const earlier = (edition: number, one: Pick<EarlierNumbers, "acts" | "told">, sameColumn = true): EarlierNumbers => ({
  ...one,
  in: EDITION(edition),
  sameColumn,
  wrong: false,
});

// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
test("other numbers over acts that are public already are told only where nobody is singled out", () => {
  const first = telling("B 20 20, W 30 30", run(1, 50, 0), run(51, 100, 1));
  const beside = (text: string, ...acts: readonly ActsOfNumbers[]) =>
    besideEarlier(telling(text, ...acts), [earlier(1, first)]).told;
  // Outcomes corrected from the one to the other: 10 of B and 10 of W.
  assert.equal(beside("B 10 30, W 20 40", run(1, 30, 0), run(31, 100, 1)), true);
  assert.equal(beside("B 11 29, W 19 41", run(1, 30, 0), run(31, 100, 1)), false);
  // The same, and one new act.
  assert.equal(beside("B 10 31, W 20 40", run(1, 30, 0), run(31, 101, 1)), false);
  // Acts added: ten to two values, nine to one, all to one, all to one and to those of whom none is stated.
  assert.equal(beside("B 30 20, W 40 30", run(1, 50, 0), run(51, 100, 1), run(101, 120, 0)), true);
  assert.equal(beside("B 29 20, W 41 30", run(1, 50, 0), run(51, 100, 1), run(101, 120, 0)), false);
  assert.equal(beside("B 40 20, W 30 30", run(1, 50, 0), run(51, 100, 1), run(101, 120, 0)), false);
  assert.equal(beside("B 30 20, W 30 30, ? 10 0", run(1, 50, 0), run(51, 100, 1), run(101, 120, 0)), false);
  // As many came as dropped out.
  assert.equal(beside("B 30 20, W 20 30", run(11, 60, 0), run(1051, 1100, 1)), false);

  assert.deepEqual(besideEarlier(first, [earlier(1, first), earlier(2, first, false)]), {
    told: true,
    before: [
      { in: EDITION(1), same: true },
      { in: EDITION(2), wrong: false },
    ],
  });
  assert.equal(
    besideEarlier(telling("B 30 20, W 40 30", first.acts, run(101, 120, 0)), [earlier(1, first, false)]).told,
    false,
  );

  // Two quarters are public; the half year has one act more, which their sum would tell.
  const quarters = [
    earlier(1, telling("B 20, W 30", run(1, 50, 0))),
    earlier(2, telling("B 20, W 29", run(51, 99, 0))),
  ];
  assert.equal(besideEarlier(telling("B 41, W 59", run(1, 100, 0)), quarters).told, false);

  const joined = (more: number) => {
    const { acts, told } = telling(`W ${50 + more}, X ${50 + more}`, run(1, 140 + 2 * more, 0));
    const values = [
      { is: { value: "B" }, fewerThanTen: true },
      { is: { value: "C" }, fewerThanTen: false },
    ];
    return { acts, told: { ...told, joined: { values, of: [40] } } };
  };
  assert.equal(besideEarlier(joined(10), [earlier(1, joined(0))]).told, true);
  const other = joined(0);
  const changed = { ...other, told: { ...other.told, joined: { ...other.told.joined, of: [30] } } };
  assert.equal(besideEarlier(joined(10), [earlier(1, changed)]).told, false);
});
