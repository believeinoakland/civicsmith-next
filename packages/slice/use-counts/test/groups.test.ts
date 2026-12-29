import assert from "node:assert/strict";
import { test } from "node:test";
import { type ActsOfNumbers, besideEarlier, type EarlierNumbers, groupsOutside, type ToldIn } from "../contract.ts";

const isOf = (name: string): ActsOfNumbers[number]["is"] =>
  name === "?" ? { none: "not_stated" } : { value: name.replace(/\d+$/, "") };
/** Acts "B 30 30": a value and its numbers; "?" is not stated. Each is of another person, whose key is the text before
 *  the number, the place of the number, and which of these it is. */
const actsOf = (text: string): ActsOfNumbers =>
  text.split(", ").flatMap((one) => {
    const [name = "", ...of] = one.split(" ");
    return of.flatMap((many, counts) =>
      Array.from({ length: Number(many) }, (_, at) => {
        const act = `${name}.${counts}.${at}`;
        return { act, counts, is: isOf(name), person: act };
      }),
    );
  });
/** The first so many acts of a value in a number are one person's. */
const byOne = (acts: ActsOfNumbers, name: string, counts: number, many: number): ActsOfNumbers =>
  acts.map((one) =>
    one.act.startsWith(`${name}.${counts}.`) && Number(one.act.split(".")[2]) < many ? { ...one, person: "P" } : one,
  );
/** What is told, as text: those by themselves, then those joined, with "<" for fewer than ten. */
function told(acts: ActsOfNumbers, numbers = 2): string {
  const answer = groupsOutside(acts, numbers);
  if (!answer.ok) return answer.code;
  if ("notGiven" in answer.told) return answer.told.notGiven;
  const name = ({ is }: Pick<ActsOfNumbers[number], "is">) => ("value" in is ? is.value : "?");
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
  ];
  assert.deepEqual(
    cases.map(([text]) => told(actsOf(text))),
    cases.map(([, says]) => says),
  );
  const [first] = actsOf("B 1 0");
  assert.ok(first);
  assert.equal(told([first, first]), "count_malformed");
  assert.equal(told([first], 0), "count_malformed");
});

// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
test("one person's several acts hinder nothing where they could be of two values, and else the column isn't given", () => {
  const some = actsOf("B 30 20, W 30 30");
  assert.equal(told(byOne(some, "B", 0, 3)), "B 30 20, W 30 30");
  // With 25 of W's 30 acts P would leave it six people.
  assert.equal(told(byOne(actsOf("B 50 20, W 30 30"), "B", 0, 25)), "tells_of_one");
  // With three acts of W's ten P would leave it eight people, and it would be joined.
  assert.equal(told(byOne(actsOf("B 30, W 10"), "B", 0, 3), 1), "tells_of_one");
  // Of 25 people with two acts each five were followed twice. Numbers by value would tell how many of those are B.
  const twice = actsOf("B 14 10, W 16 10").map((one) => {
    const [name, , at] = one.act.split(".");
    return { ...one, person: `${name}.${Number(at) < 10 ? at : 10 + Math.floor((Number(at) - 10) / 2)}` };
  });
  assert.equal(told(twice), "tells_of_one");
  // Twelve acts of three people.
  const twelve = actsOf("B 12 20, C 40 50, W 60 50, X 60 50");
  assert.equal(told(byOne(twelve, "B", 0, 10)), "W 60 50, X 60 50 | B+C 52 70");
});

const EDITION = (edition: number): ToldIn => ({ case: "CASE-2026-0001" as ToldIn["case"], edition });
const telling = (acts: ActsOfNumbers, numbers = 2) => {
  const answer = groupsOutside(acts, numbers);
  assert.ok(answer.ok && !("notGiven" in answer.told));
  return { acts, told: answer.told };
};
const earlier = (edition: number, one: Pick<EarlierNumbers, "acts" | "told">, sameColumn = true): EarlierNumbers => ({
  ...one,
  in: EDITION(edition),
  sameColumn,
  wrong: false,
});

// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
test("other numbers over acts that are public already are told only where nobody is singled out", () => {
  const first = telling(actsOf("B 20 20, W 30 30"));
  const beside = (acts: ActsOfNumbers, ...before: readonly ReturnType<typeof telling>[]) =>
    besideEarlier(
      telling(acts),
      (before.length === 0 ? [first] : before).map((one, at) => earlier(at + 1, one)),
    ).told;
  /** So many of a value corrected from the first number to the second. */
  const corrected = (b: number, w: number): ActsOfNumbers =>
    first.acts.map((one) => {
      const [name, counts, at] = one.act.split(".");
      return counts === "0" && Number(at) < (name === "B" ? b : w) ? { ...one, counts: 1 } : one;
    });
  const added = (text: string): ActsOfNumbers => [...first.acts, ...actsOf(text)];
  assert.equal(beside(corrected(10, 10)), true);
  assert.equal(beside(corrected(9, 11)), false);
  assert.equal(beside([...corrected(10, 10), ...actsOf("B2 0 1")]), false);
  // Acts added: ten to two values, nine to one, all to one, all to one and to those of whom none is stated.
  assert.equal(beside(added("B2 10 0, W2 10 0")), true);
  assert.equal(beside(added("B2 9 0, W2 11 0")), false);
  assert.equal(beside(added("B2 20 0")), false);
  assert.equal(beside(added("B2 10 0, ? 10 0")), false);
  // As many came as dropped out: all of one value each, and ten of both.
  assert.equal(beside([...first.acts.filter(({ act }) => !/^W\.0\.\d$/.test(act)), ...actsOf("B2 10 0")]), false);
  const fewer = first.acts.filter(({ act }) => !/^.\.0\.\d$/.test(act));
  assert.equal(beside([...fewer, ...actsOf("B2 10 0, W2 10 0")]), true);
  // Ten dropped out and fifteen came: the number told differs by five.
  assert.equal(beside([...fewer, ...actsOf("B2 15 0, W2 15 0")]), false);

  assert.deepEqual(besideEarlier(first, [earlier(1, first), earlier(2, first, false)]), {
    told: true,
    before: [
      { in: EDITION(1), same: true },
      { in: EDITION(2), wrong: false },
    ],
  });
  assert.equal(besideEarlier(telling(added("B2 10 0, W2 10 0")), [earlier(1, first, false)]).told, false);

  // Two quarters are public; the half year has one act more, which their sum would tell.
  const second = telling(actsOf("B3 20 20, W3 30 30"));
  assert.equal(beside([...added("B3 20 20, W3 30 30"), ...actsOf("B2 1 0")], first, second), false);
  assert.equal(beside(added("B3 20 20, W3 30 30"), first, second), true);

  // Two years without an act in common. P's act was followed in the one and not in the other; all others' came out alike.
  const people = (acts: ActsOfNumbers): ActsOfNumbers =>
    acts.map((one) => ({ ...one, person: one.act.replace("3", "") }));
  const alike = second.acts;
  const but = alike.map((one) => (one.act === "B3.0.0" ? { ...one, counts: 1 } : one));
  assert.equal(beside(people(alike), first), true);
  assert.equal(beside(people(but), first), false);

  // Twenty people came, nine to B and eleven to W, and the edition said it gives no numbers. One more came: numbers now
  // would tell that this one is B, as ten and ten would have been told.
  const came = telling(added("B2 9 0, W2 11 0"));
  const third = telling([...came.acts, ...actsOf("B3 1 0")]);
  assert.equal(besideEarlier(third, [earlier(1, first)]).told, true);
  const said = [earlier(1, first), { ...earlier(2, came), told: null }];
  assert.deepEqual(besideEarlier(third, said), { told: false, before: [{ in: EDITION(1), wrong: false }] });

  // Of those joined not one act may differ.
  const some = telling(actsOf("B 4 5, C 30 30, W 40 50, X 40 50"));
  assert.equal(beside([...some.acts, ...actsOf("W2 10 0, X2 10 0")], some), true);
  assert.equal(beside([...some.acts, ...actsOf("C2 10 0, W2 10 0, X2 10 0")], some), false);
});
