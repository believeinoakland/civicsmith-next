// The boxes by which a member says which people their question names: two of one name are told apart beside them, and that
// there may be more of them is said. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen } from "@civicsmith/ui-apart";
import { type Given, keysIn, type Reading } from "@civicsmith/ui-shell";
import { type Naming, type Persons, whomIn } from "../src/naming.ts";

/** An id or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const ana = (id: string): Entity => ({
  id: as(id),
  kind: "person",
  label: "Ana Ruiz",
  aliases: [],
  identifiers: [],
  registered: as("2026-10-04T16:12:00.000Z"),
  removed: [],
});
/** Somebody whose name another has too; nothing is asked of who they are today. */
const shared = (id: string): Reading<Chosen> => ({
  is: "read",
  value: { entity: ana(id), others: { is: "read", value: { shared: true, who: null } } },
});
const NAMING: Naming = { of: "ask-action", each: { words: "Did Ana Ruiz sign?" }, about: [] };
/** The boxes as they stand for two of that name, by what came of telling each apart. */
const whom = (each: readonly Reading<Chosen>[], truncated = false, of = "ask-action") => {
  const persons = ["ENT-1", "ENT-2"].map((id) => ({ person: ana(id).id, label: "Ana Ruiz", publicRole: null }));
  const value: Persons = { given: { persons, truncated }, each };
  return whomIn({ memory: { naming: NAMING }, readings: { persons: { is: "read", value } }, remember: () => {} }, of);
};
const ticking = (...ticked: readonly string[]): Given => ({
  typed: () => "",
  chosen: () => null,
  ticked: () => ticked,
  file: () => null,
  picked: () => [],
  reason: "",
  password: "",
});

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("two of one name are told apart beside their boxes, and that there may be more is said", () => {
  const says = (...given: Parameters<typeof whom>) => {
    const { shown } = whom(...given);
    const keys: readonly string[] = shown === null ? [] : keysIn(shown);
    return [
      "screen.notes.names-persons",
      "screen.subject.added-on",
      "screen.subject.who-waiting",
      "screen.apart.others-unread",
      "screen.apart.more-named",
    ].map((key) => keys.filter((one) => one === key).length);
  };
  const [one, other] = [shared("ENT-1"), shared("ENT-2")];
  assert.deepEqual(says([one, other]), [1, 2, 0, 0, 0]);
  assert.deepEqual(says([{ is: "waiting" }, { is: "unreached" }], true), [1, 0, 1, 1, 1]);
  assert.deepEqual(says([one, other], true, "ask-CORR-1"), [0, 0, 0, 0, 0]);
});

test("whom the member ticked is who is meant, and nobody who isn't listed", () => {
  assert.deepEqual(whom([]).meant(ticking("ENT-2", "ENT-9")), ["ENT-2"]);
  assert.deepEqual(whom([], false, "ask-CORR-1").meant(ticking("ENT-2")), []);
});
