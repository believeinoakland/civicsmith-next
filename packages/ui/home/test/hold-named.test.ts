// How an item about a litigation hold says which hold it is.
import assert from "node:assert/strict";
import test from "node:test";
import { type Item, itemRow } from "../src/item.ts";

const AT = "2026-10-04T16:12:00.000Z";
const drawn = (subject: object, values: object): string => {
  const says = { code: "removed_under_hold", values: { by: "dev", ...values } };
  const item = {
    ...{ id: "litigation-holds-2:a", kind: "hold_told", class: "status", machineWork: false, subject, instances: [] },
    ...{ homes: { cases: [], installation: false, unknown: [] }, summary: says, detail: says, door: null, options: [] },
    ...{ deadline: null, whose: null, new: false, snoozed: null, basis: { rests: [subject], derivation: null } },
    ...{ raised: AT, raisedUnknown: null, addressed: [{ to: "member", member: "ana" }] },
  };
  const reader = { me: { member: "ana" }, liking: { language: "en" }, now: () => Date.parse(AT) };
  return JSON.stringify(itemRow(reader, item as unknown as Item, { within: null }));
};
const HOLD = { kind: "litigation_hold", id: "LHOLD-1" };
const UNTOLD = "screen.queue.unnamed";

// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
test("a hold is called by what it is on, and one that the reader may not see is said to be untold", () => {
  const named = drawn({ ...HOLD, title: "The records request" }, { on: "action" });
  assert.ok(named.includes("The records request") && !named.includes(UNTOLD) && !named.includes("hold-on-"));
  for (const on of ["project", "case", "action"]) {
    const row = drawn({ ...HOLD, title: null }, { on });
    assert.ok(row.includes(`screen.queue.hold-on-${on}`) && row.includes("LHOLD-1") && !row.includes(UNTOLD), on);
  }
  const unseen = drawn({ kind: "removal", id: "removed/1", title: null }, {});
  assert.ok(unseen.includes(UNTOLD) && !unseen.includes("hold-on-"));
});
