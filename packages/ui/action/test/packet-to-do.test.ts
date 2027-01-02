// What an owner is told of a packet for a lawyer that says a number under ten, and what an administrator is asked of a hold's
// locked copies, on the Action dashboard. It needs no browser.
//
// The items are made up as `slice/counsel-packets` (`src/owners-told.ts`) and `slice/held-copies` (`src/items.ts`) raise them:
// the subject of each is the packet or the taking, and its basis too, and it names no action.
import assert from "node:assert/strict";
import test from "node:test";
import { actions } from "../src/actions.ts";
import { drawn, page, yes } from "./drawn.ts";

const shown = (kind: string, code: string, about: { readonly kind: string; readonly id: string }) => {
  const item = {
    ...{ id: "I1", kind, class: "to_do", homes: { cases: [] }, snoozed: null, deadline: null },
    ...{ subject: { ...about, title: null }, instances: [], basis: { rests: [about] }, whose: "mine" },
    ...{ machineWork: false, summary: { code, values: { by: "mai" } }, door: null, options: [] },
  };
  const classes = { to_do: "read", noticed: "read", status: "read" };
  return drawn(actions, {
    readings: {
      all: yes({ given: page(), each: [] }),
      feed: yes({ items: [item], next: null, sources: [], classes, quieted: 0 }),
      passed: yes(page()),
    },
  });
};

// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
test("the To-do of a packet with a small number leads to that packet, and to no letter", () => {
  const { says, text } = shown("packet_small_count", "packet_small_count", { kind: "counsel_packet", id: "BRIEF-1" });
  assert.ok(says("screen.actions.open-packet") && text.includes("/app/brief-counsel/BRIEF-1"));
  assert.ok(!says("screen.actions.open-text") && !says("screen.actions.needs-none"));
});

// canon:y830vm — An administrator's powers beyond membership, and nothing else
test("the To-do to agree that locked copies are taken out leads to that very request", () => {
  const taking = { kind: "locked_copies_taking", id: "LTAKE-1" };
  const { says, text } = shown("locked_copies_wanted", "copies_wanted", taking);
  assert.ok(says("screen.actions.open-hold") && text.includes("/app/litigation-hold/LTAKE-1"));
  assert.ok(!says("screen.actions.needs-none"));
});
