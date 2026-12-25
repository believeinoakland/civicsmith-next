// What the lists answer where the places chosen differ, over a combination of a held profile and an altered copy of it: no
// two profiles held today differ on a rule or on a kind of proceeding.
import assert from "node:assert/strict";
import test from "node:test";
import { type Combination, combine, get, list, type Profile } from "@civicsmith/found-jurisdictions";
import { kindsOf, rulesOf } from "../src/place-lists.ts";

type Entry = Record<string, unknown>;
type Altered = Profile & { readonly deadlines: Entry[]; readonly proceeding_kinds: Entry[] };

/** The held profile made up for a test, read with a copy of it that `alter` changed. */
function withAltered(alter: (copy: Altered) => void): Extract<Combination, { ok: true }> {
  const held = get(list().find(({ test: madeUp }) => madeUp)?.id as Profile["id"]) as Profile;
  const copy = { ...structuredClone(held), id: "altered" } as Altered;
  alter(copy);
  const made = combine([held, copy]);
  return made.ok ? made : assert.fail(JSON.stringify(made.errors));
}

const entry = (entries: readonly Entry[], key: string, name: string): Entry =>
  entries.find((one) => one[key] === name) ?? assert.fail(name);

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a fact of a rule on which the places differ is withheld and named, and the rest of the rule stands", () => {
  const given = withAltered(({ deadlines }) => {
    Object.assign(entry(deadlines, "rule", "examiner_reply"), { amount: 30, owed_by: "group" });
    Object.assign(entry(deadlines, "rule", "claim_notice"), { roll: false });
  });
  const rules = rulesOf(given);
  const reply = rules.find(({ rule }) => rule === "examiner_reply");
  assert.deepEqual([...(reply?.withheld ?? [])].sort(), ["binds", "time"]);
  assert.equal(reply?.time, null);
  assert.equal(reply?.binds, null);
  assert.equal(reply?.countedFrom?.start, "third_party");
  assert.equal(reply?.bases.length, 2);
  assert.deepEqual(rules.find(({ rule }) => rule === "claim_notice")?.withheld, ["else"]);
  assert.deepEqual(rules.find(({ rule }) => rule === "service_lapse")?.withheld, []);
});

test("a key given to rules for two things stands once, as the rule the acts go by", () => {
  const given = withAltered(({ deadlines }) => {
    Object.assign(entry(deadlines, "rule", "service_lapse"), { applies_to: "claim", amount: 3 });
  });
  const listed = rulesOf(given).filter(({ rule }) => rule === "service_lapse");
  assert.equal(listed.length, 1);
  assert.equal(listed[0]?.appliesTo.what, "action_kind");
  assert.equal(listed[0]?.time?.amount, 2);
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a kind of proceeding with two meanings stands once, said to be differed on, with neither told", () => {
  const given = withAltered(({ proceeding_kinds }) => {
    entry(proceeding_kinds, "kind", "harbour_inquiry").forum_kind = "court";
  });
  const kinds = kindsOf(given);
  assert.deepEqual(
    kinds.filter(({ kind }) => kind === "harbour_inquiry"),
    [
      {
        kind: "harbour_inquiry",
        differs: true,
        bases: given.view.profiles.map((profile) => ({ profile, basis: "TEST" })),
      },
    ],
  );
  assert.equal(kinds.find(({ kind }) => kind === "commitment_suit")?.differs, false);
});
