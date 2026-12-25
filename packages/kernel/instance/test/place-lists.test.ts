// What the lists answer where the places chosen differ, over a combination of a held profile and an altered copy of it: no
// two profiles held today differ on a rule, a kind of proceeding or a response status.
import assert from "node:assert/strict";
import test from "node:test";
import { type Combination, combine, get, list, type Profile } from "@civicsmith/found-jurisdictions";
import { kindsOf, rulesOf, statusesOf } from "../src/place-lists.ts";

type Entry = Record<string, unknown>;
type Altered = Profile & { readonly deadlines: Entry[]; readonly proceeding_kinds: Entry[] } & {
  readonly vocabulary: { readonly response_statuses: Entry[] };
};

/** The held profile made up for a test, or else the other one held, read with a copy of it that `alter` changed. */
function withAltered(
  alter: (copy: Altered) => void,
  madeUp = true,
): { readonly given: Extract<Combination, { ok: true }>; readonly profiles: readonly Profile[] } {
  const held = get(list().find((one) => one.test === madeUp)?.id as Profile["id"]) as Profile;
  const copy = { ...structuredClone(held), id: "altered" } as Altered;
  alter(copy);
  const made = combine([held, copy]);
  return made.ok ? { given: made, profiles: [held, copy] } : assert.fail(JSON.stringify(made.errors));
}

const entry = (entries: readonly Entry[], key: string, name: string): Entry =>
  entries.find((one) => one[key] === name) ?? assert.fail(name);

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a fact of a rule on which the places differ is withheld and named, and the rest of the rule stands", () => {
  const { given, profiles } = withAltered(({ deadlines }) => {
    // A profile may write a period in days short, as `days` alone.
    const reply = entry(deadlines, "rule", "examiner_reply");
    delete reply.units;
    delete reply.amount;
    Object.assign(reply, { days: 30, owed_by: "group" });
    Object.assign(entry(deadlines, "rule", "claim_notice"), { roll: false });
    Object.assign(entry(deadlines, "rule", "registry_answer"), { status: "researched" });
  });
  const rules = rulesOf(given, profiles);
  const reply = rules.find(({ rule }) => rule === "examiner_reply");
  const [held, altered] = given.view.profiles.map((profile) => ({ profile, basis: "TEST" }));
  assert.deepEqual(reply?.withheld, [
    {
      fact: "time",
      places: [
        { ...held, says: { amount: 28, units: "days", count: "calendar" } },
        { ...altered, says: { amount: 30, units: "days", count: "calendar" } },
      ],
    },
    {
      fact: "binds",
      places: [
        { ...held, says: "body" },
        { ...altered, says: "group" },
      ],
    },
  ]);
  assert.equal(reply?.time, null);
  assert.equal(reply?.binds, null);
  assert.equal(reply?.countedFrom?.start, "third_party");
  assert.equal(reply?.bases.length, 2);
  assert.deepEqual(rules.find(({ rule }) => rule === "claim_notice")?.withheld, [
    {
      fact: "else",
      places: [
        { ...held, says: "Test Stat. § 9.20" },
        { ...altered, says: "Test Stat. § 9.20" },
      ],
    },
  ]);
  // How a place's rule is known is no part of what the rule says.
  assert.deepEqual(rules.find(({ rule }) => rule === "registry_answer")?.withheld, []);
  assert.deepEqual(rules.find(({ rule }) => rule === "service_lapse")?.withheld, []);
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a later text that the places give alike is told on the basis of each", () => {
  const { given, profiles } = withAltered(({ deadlines }) => {
    const { amended } = entry(deadlines, "rule", "records_response");
    Object.assign(amended as Entry, { basis: "2026-12-24 https://law.example/later" });
  }, false);
  const changes = rulesOf(given, profiles).find(({ rule }) => rule === "records_response")?.changes;
  assert.deepEqual(changes?.bases, [
    {
      profile: given.view.profiles[0],
      basis: "2026-12-23 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip",
    },
    { profile: "altered", basis: "2026-12-24 https://law.example/later" },
  ]);
});

test("a key given to rules for two things stands once, as the rule the acts go by, and the other is named", () => {
  const { given, profiles } = withAltered(({ deadlines }) => {
    Object.assign(entry(deadlines, "rule", "service_lapse"), { applies_to: "claim", amount: 3 });
  });
  const listed = rulesOf(given, profiles).filter(({ rule }) => rule === "service_lapse");
  assert.equal(listed.length, 1);
  assert.equal(listed[0]?.appliesTo.what, "action_kind");
  assert.equal(listed[0]?.time?.amount, 2);
  assert.deepEqual(
    listed[0]?.passedOver.map(({ appliesTo, bases }) => ({ appliesTo, bases })),
    [{ appliesTo: { what: "claim" }, bases: [{ profile: "altered", basis: "TEST" }] }],
  );
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a kind of proceeding with two meanings stands once, said to be differed on, with what each place means", () => {
  const { given } = withAltered(({ proceeding_kinds }) => {
    entry(proceeding_kinds, "kind", "harbour_inquiry").forum_kind = "court";
  });
  const kinds = kindsOf(given);
  assert.deepEqual(
    kinds.filter(({ kind }) => kind === "harbour_inquiry"),
    [
      {
        kind: "harbour_inquiry",
        differs: true,
        meanings: given.view.profiles.map((profile, index) => ({
          label: "harbour commission inquiry",
          forum: index === 0 ? "commission" : "court",
          bases: [{ profile, basis: "TEST" }],
        })),
      },
    ],
  );
  assert.equal(kinds.find(({ kind }) => kind === "commitment_suit")?.differs, false);
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a response status that the places word differently is said to be differed on, and one given under another law alone is not", () => {
  const { given } = withAltered(({ vocabulary: { response_statuses } }) => {
    entry(response_statuses, "status", "implemented").label = "Done";
    entry(response_statuses, "status", "declined").citation = "Test Stat. § 9.99";
  });
  const statuses = statusesOf(given);
  const [held, altered] = given.view.profiles.map((profile) => [{ profile, basis: "TEST" }]);
  const by = (citation: string, bases: unknown) => ({ citation, appliesTo: null, bases });
  assert.deepEqual(
    statuses.filter(({ status }) => status === "implemented" || status === "declined"),
    [
      {
        status: "implemented",
        differs: true,
        meanings: [
          { label: "Implemented", givenBy: [by("Test Stat. § 3.40", held)] },
          { label: "Done", givenBy: [by("Test Stat. § 3.40", altered)] },
        ],
      },
      {
        status: "declined",
        differs: false,
        label: "Will not be implemented",
        givenBy: [by("Test Stat. § 3.41", held), by("Test Stat. § 9.99", altered)],
      },
    ],
  );
});
