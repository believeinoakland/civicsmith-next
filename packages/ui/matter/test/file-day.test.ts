// What is asked while a record that is one file is looked through: the team's zone, by which its day is told. It needs no
// browser.
import assert from "node:assert/strict";
import test from "node:test";
import { askOpen, type LookingMade } from "../src/laying-seen.ts";

/** An id, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
type Record = NonNullable<LookingMade["form"]["record"]>;
const RECORD: Record = {
  calls: "the register of contracts",
  listed: null,
  each: { document: "register", calls: "the register", holds: [], fromBody: false },
  keeper: null,
  terms: [],
};
const LISTS: Record["listed"] = { document: "calendar", calls: "the calendar", holds: [], fromBody: false };
const looking = (record: Record): LookingMade => ({
  does: "look",
  looking: null,
  nth: 0,
  of: { project: as("PROJ-1"), event: as("EVT-1"), office: as("ENT-9"), norm: as("STD-1"), portion: null },
  place: "7.2",
  question: "amount",
  form: { of: [], takes: "done", quotes: [], kinds: [], lookedFor: [], day: false, votes: null, record, ways: [] },
  listed: [],
  held: [],
  terms: {},
  keptTerms: [],
  began: null,
});

// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("the team's zone is asked for a record that is one file, and for no other", () => {
  const asked = (record: Record) =>
    Object.keys(askOpen({ open: looking(record), naming: { of: "", each: {}, about: [] } }, () => 0));
  assert.deepEqual(asked(RECORD), ["zone"]);
  assert.deepEqual(asked({ ...RECORD, listed: LISTS }), []);
});
