import assert from "node:assert/strict";
import { test } from "node:test";
import { OUTCOME_KINDS } from "@civicsmith/found-rule-questions";
import {
  type ActCounted,
  type ActCounts,
  type CountBy,
  countsAs,
  countUse,
  type UseStated,
  useSays,
} from "../contract.ts";

const POSTED = {
  key: "posted",
  speaksOf: "when and where the contract was posted",
  notLookedAt: ["what the posting says"],
};

// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
test("an act counts by what the evidence shows of it on the part that the count is of", () => {
  assert.deepEqual(
    OUTCOME_KINDS.map((reads) => countsAs({ reads, part: POSTED }, POSTED)),
    ["followed", "not_followed", "asked_nothing", "not_told", "not_told"],
  );
  assert.equal(countsAs(null, null), "not_told");
  assert.equal(countsAs({ reads: "followed", part: POSTED }, null), "not_told");
  assert.equal(countsAs({ reads: "not_followed", part: null }, POSTED), "not_told");
});

const column = (at: number, called: string, ofPeople = false): CountBy => ({
  column: at,
  called,
  ofPeople,
  earlier: [],
});
/** So many acts that count so, each of another person, of these values. */
const some = (many: number, counts: ActCounts, ...values: readonly (string | null)[]): readonly ActCounted[] =>
  Array.from({ length: many }, (_, at) => {
    const act = `${counts} ${values.join()} ${at}`;
    return {
      act,
      counts,
      values: values.map((value) => ({ is: value === null ? { none: "not_stated" } : { value }, person: act })),
    };
  });
function count(acts: readonly ActCounted[], columns: readonly CountBy[], outside = false) {
  const answer = countUse(acts, columns, outside);
  assert.ok(answer.ok);
  return answer.counted;
}
const ACTS = [
  ...some(5, "not_followed", "District 7"),
  ...some(2, "followed", "District 7"),
  ...some(1, "not_told", "District 7"),
  ...some(12, "followed", "District 10"),
  ...some(1, "asked_nothing", null),
];

// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
test("the count is the same in whatever order the acts come, with its values in the order of their text", () => {
  const counted = count(ACTS, [column(3, "district")]);
  assert.deepEqual(count([...ACTS].reverse(), [column(3, "district")]), counted);
  assert.deepEqual(counted, {
    all: { followed: 14, notFollowed: 5, askedNothing: 1, notTold: 1 },
    uneven: true,
    shared: [
      {
        column: 3,
        called: "district",
        ofPeople: false,
        before: [],
        groups: [
          { is: { value: "District 10" }, of: { followed: 12, notFollowed: 0, askedNothing: 0, notTold: 0 } },
          { is: { value: "District 7" }, of: { followed: 2, notFollowed: 5, askedNothing: 0, notTold: 1 } },
          { is: { none: "not_stated" }, of: { followed: 0, notFollowed: 0, askedNothing: 1, notTold: 0 } },
        ],
        joined: null,
        personUnknown: null,
      },
    ],
  });
  assert.equal(count(some(3, "not_followed", "x"), [column(0, "district")]).uneven, false);
  const refused = { ok: false, code: "count_malformed" };
  assert.deepEqual(countUse(ACTS, [], false), refused);
  assert.deepEqual(countUse([...ACTS, ...ACTS], [column(3, "district")], false), refused);
  assert.deepEqual(countUse(some(1, "followed", "a", "b"), [column(3, "x"), column(3, "y")], false), refused);
});

const PEOPLE = [
  ...some(12, "followed", "A", "F"),
  ...some(12, "followed", "B", "M"),
  ...some(12, "not_followed", "A", "M"),
  ...some(12, "not_followed", "B", "F"),
];
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
test("outside the team one column of people is told, the first that can be, also beside what is public", () => {
  const [race, sex] = [column(0, "race", true), column(1, "sex", true)];
  const given = (acts: readonly ActCounted[], ...columns: readonly CountBy[]) =>
    count(acts, columns, true).shared.map((one) => ("notGiven" in one ? one.notGiven : "told"));
  assert.deepEqual(given(PEOPLE, race, sex), ["told", "another_told"]);
  const bySex = {
    in: {
      case: "CASE-2026-0001" as UseStated["counted"]["shared"][number]["before"][number]["in"]["case"],
      edition: 2,
    },
    acts: PEOPLE.map(({ act, counts, values }) => ({
      act,
      counts: counts === "followed" ? 0 : 1,
      is: values[1]?.is ?? { none: "not_told" as const },
      person: act,
    })),
    told: {
      groups: ["F", "M"].map((value) => ({ is: { value }, of: [12, 12, 0, 0] })),
      joined: null,
      personUnknown: null,
    },
    wrong: false,
  };
  const sexThere = { ...sex, earlier: [{ ...bySex, sameColumn: true }] };
  assert.deepEqual(given(PEOPLE, { ...race, earlier: [{ ...bySex, sameColumn: false }] }, sexThere), [
    "beside_public",
    "told",
  ]);
  // Nine people: with nothing public beside it an edition doesn't mention the column, and else has the one reason.
  assert.deepEqual(given(PEOPLE.slice(0, 9), race, sexThere), ["beside_public"]);
  const nine = countUse(PEOPLE.slice(0, 9), [race, sex], true);
  assert.deepEqual(nine.ok && nine.keptBack.map(({ called }) => called), ["race", "sex"]);
  // Of one more act it isn't known whose it is: it is told apart, and in no value.
  const [first] = PEOPLE;
  assert.ok(first);
  const nobody = { ...first, act: "more", values: first.values.map(({ is }) => ({ is, person: null })) };
  const [more] = count([...PEOPLE, nobody], [race, sex], true).shared;
  const [without] = count(PEOPLE, [race, sex], true).shared;
  assert.deepEqual(more, {
    ...without,
    personUnknown: { followed: 1, notFollowed: 0, askedNothing: 0, notTold: 0 },
  });
});

const ID = "NORM-2026-0001" as UseStated["policy"]["norm"];
const stated: Omit<UseStated, "says"> = {
  finding: "f1",
  policy: { norm: ID, title: "Purchasing policy", citedAs: 'Section "4"', portion: null, words: null, heldIn: [] },
  part: null,
  office: "Public Works",
  over: {
    kind: "award",
    limits: [{ side: "from", including: false, figure: "$50,000" }],
    from: "2025-01-01",
    to: "2025-12-31",
    stood: { from: "2024-03-01", to: null },
    otherDays: 3,
    undated: 1,
    outside: 2,
  },
  acts: [],
  table: null,
  counted: count(ACTS, [column(3, "district")]),
  notCountedBy: [],
};

// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
test("the whole of what is said of a count, of all of a policy and of a part of it", () => {
  assert.equal(
    useSays(stated),
    "The policy: “Purchasing policy”, “Section '4'”. The office: “Public Works”. " +
      "Counted are 21 awards from 1 January to 31 December 2025 in which the team's record names this office. " +
      "As the policy has it, only those of more than “$50,000” are. " +
      "The policy was followed in 14 of them and not followed in 5. It asked nothing of 1. " +
      "Of 1 it can't be told whether it was followed. This speaks of all that the policy asks. " +
      "This version of the policy stood from 1 March 2024; its last day isn't known. " +
      "Of its other days the record holds 3 more such awards. Of 1 more the day isn't known, so it isn't counted. " +
      "2 more in that time aren't counted, since the amount is “$50,000” or less. " +
      "There may be others that this count doesn't have. " +
      "By “district”: “District 10”: followed in 12, not followed in 0; " +
      "“District 7”: followed in 2, not followed in 5, can't be told of 1; " +
      "none stated: followed in 0, not followed in 0, asked nothing of 1.",
  );
  const all = { followed: 100, notFollowed: 90, askedNothing: 0, notTold: 0 };
  const people = { ofPeople: true, before: [] };
  const before = { case: "CASE-2026-0001" as (typeof people.before)[number], edition: 2 };
  assert.equal(
    useSays({
      ...stated,
      part: POSTED,
      over: {
        ...stated.over,
        limits: [],
        stood: { from: "2025-01-01", to: "2025-12-31" },
        otherDays: 0,
        undated: 0,
        outside: 0,
      },
      counted: {
        all,
        uneven: true,
        shared: [
          {
            ...people,
            column: 0,
            called: "race",
            before: [{ in: before, same: true }],
            groups: [{ is: { value: "A" }, of: { ...all, followed: 60, notFollowed: 60 } }],
            joined: {
              values: [
                { is: { value: "B" }, fewerThanTen: true },
                { is: { value: "C" }, fewerThanTen: false },
              ],
              of: { ...all, followed: 40, notFollowed: 28 },
            },
            personUnknown: { ...all, followed: 0, notFollowed: 2 },
          },
          { ...people, column: 1, called: "sex", before: [{ in: before, wrong: true }], notGiven: "beside_public" },
        ],
      },
    }),
    "The policy: “Purchasing policy”, “Section '4'”. The office: “Public Works”. " +
      "Counted are 190 awards from 1 January to 31 December 2025 in which the team's record names this office. " +
      "On when and where the contract was posted, the policy was followed in 100 of them and not followed in 90. " +
      "Not looked at: what the posting says. " +
      "This version of the policy stood from 1 January to 31 December 2025. " +
      "There may be others that this count doesn't have. " +
      "On that, by “race”: “A”: followed in 60, not followed in 60; " +
      "told together, “B” (fewer than ten people), “C”: followed in 40, not followed in 28. " +
      "On that, of 2 it isn't known who the person is, so they are in none of these: followed in 0, not followed in 2. " +
      "The same numbers stand in edition 2 of CASE-2026-0001. " +
      "The numbers of people in edition 2 of CASE-2026-0001 were counted wrongly, by what was corrected since. " +
      "On that, by “sex” no numbers are given: " +
      "by themselves or side by side with those in edition 2 of CASE-2026-0001, they could tell of a person.",
  );
});
