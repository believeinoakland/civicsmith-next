// How the item that somebody administers no more is drawn.
import assert from "node:assert/strict";
import test from "node:test";
import { type Item, itemRow } from "../src/item.ts";
import { muting } from "../src/queue-quiet.ts";

const AT = "2026-10-04T16:12:00.000Z";
const SAYS = { code: "you_stepped_down", values: { who: "ana" } };
const ITEM = {
  id: "access-2:a",
  kind: "administrator_ended",
  class: "noticed",
  machineWork: false,
  subject: { kind: "member", id: "ana", title: "ana" },
  instances: [],
  homes: { cases: [], installation: true, unknown: [] },
  ...{ summary: SAYS, detail: SAYS, door: null, options: [], deadline: null, whose: null, new: true, snoozed: null },
  basis: { rests: [{ kind: "member", id: "ana" }], derivation: null },
  ...{ raised: AT, raisedUnknown: null, addressed: [{ to: "member", member: "ana" }] },
};

// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
test("that somebody administers no more is told with its day, as nobody's move, and is cleared by Seen", () => {
  const reader = { me: { member: "ana" }, liking: { language: "en" }, now: () => Date.parse(AT) };
  const drawn = JSON.stringify(itemRow(reader, ITEM as unknown as Item, { within: null }));
  assert.ok(drawn.includes("item.administrator_ended.says.you_stepped_down"));
  assert.ok(drawn.includes(`"is":"moment","at":"${AT}"`));
  assert.ok(!drawn.includes("screen.queue.move"));
  assert.ok(JSON.stringify(muting(ITEM as unknown as Item)).includes("screen.queue.seen"));
});
