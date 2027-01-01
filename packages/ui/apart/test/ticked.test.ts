// What stands beside the boxes by which a member says which persons their words name.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { type Chosen, personsToTick } from "../contract.ts";

const FENN = {
  ...{ id: "ENT-2026-0001" as Entity["id"], kind: "person", label: "Tobias Fenn", aliases: [], identifiers: [] },
  ...{ registered: "2026-12-30T10:00:00.000Z" as Entity["registered"], removed: [] },
} as const satisfies Entity;
const WAITING = { is: "waiting" } as const;
const chosen = (others: Chosen["others"]): Reading<Chosen> => ({ is: "read", value: { entity: FENN, others } });
const shared = (is: boolean): Reading<Chosen> => chosen({ is: "read", value: { shared: is, who: null } });

/** The words beside one box, by their keys; and whether the name is there. */
function ticked(read: Reading<Chosen>, label: string | null = FENN.label) {
  const { choices, more } = personsToTick({ given: { persons: [{ person: FENN.id, label }] }, each: [read] });
  const [one] = choices;
  assert.ok(one !== undefined && more === null);
  assert.equal(one.value, FENN.id);
  return [JSON.stringify(one.words).includes(FENN.label), ...keysIn(one.words).filter((key) => /^screen\./.test(key))];
}

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a box has the name, and beside it what tells two of one name apart, or that this waits or can't be read", () => {
  assert.deepEqual(ticked(shared(false)), [true]);
  assert.deepEqual(ticked(shared(true)), [true, "screen.subject.added-on"]);
  assert.deepEqual(ticked(WAITING), [true, "screen.subject.who-waiting"]);
  assert.deepEqual(ticked(chosen(WAITING)), [true, "screen.subject.who-waiting"]);
  assert.deepEqual(ticked({ is: "unreached" }), [true, "screen.apart.others-unread"]);
  assert.deepEqual(ticked(shared(false), null), [false, "screen.subject.no-name"]);
});

test("where more were possible than were looked for, that is said beside the boxes", () => {
  const { choices, more } = personsToTick({ given: { persons: [], truncated: true }, each: [] });
  assert.deepEqual([choices, more === null ? [] : keysIn(more)], [[], ["screen.apart.more-named"]]);
});
