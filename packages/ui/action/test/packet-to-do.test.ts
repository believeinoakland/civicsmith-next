// What an owner is told of a packet for a lawyer that says a number under ten, on the Action dashboard. It needs no browser.
//
// The item is made up as `slice/counsel-packets` raises it (`src/owners-told.ts`): its subject is the packet, and its basis
// too, and it names no action.
import assert from "node:assert/strict";
import test from "node:test";
import { actions } from "../src/actions.ts";
import { drawn, page, yes } from "./drawn.ts";

// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
test("the To-do of a packet with a small number leads to that packet, and to no letter", () => {
  const packet = { kind: "counsel_packet", id: "BRIEF-1" };
  const item = {
    ...{ id: "I1", kind: "packet_small_count", class: "to_do", homes: { cases: [] }, snoozed: null, deadline: null },
    ...{ subject: { ...packet, title: null }, instances: [], basis: { rests: [packet] }, whose: "mine" },
    ...{ machineWork: false, summary: { code: "packet_small_count", values: {} }, door: null, options: [] },
  };
  const classes = { to_do: "read", noticed: "read", status: "read" };
  const { says, text } = drawn(actions, {
    readings: {
      all: yes({ given: page(), each: [] }),
      feed: yes({ items: [item], next: null, sources: [], classes, quieted: 0 }),
      passed: yes(page()),
    },
  });
  assert.ok(says("screen.actions.open-packet") && text.includes("/app/brief-counsel/BRIEF-1"));
  assert.ok(!says("screen.actions.open-text") && !says("screen.actions.needs-none"));
});
