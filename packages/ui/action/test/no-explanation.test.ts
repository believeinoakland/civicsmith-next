// What an AI proposes with no reason that the reader is told: every page says so in the same words, whether it gave none or
// it isn't told. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { action } from "../src/action.ts";
import { drawn, OWN, page, whole, yes } from "./drawn.ts";

const NONE = "screen.shell.no-explanation";
const READINGS = {
  ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
  ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
  ...{ holds: yes({ ...page(), unseen: [] }), invited: yes({ given: [], more: {} }), whole: whole() },
};

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a proposal for an action with no reason to show says that no explanation is shown", () => {
  const says = (proposal: object) => {
    const held = { id: "P1", request: null, by: "assistant", machine: true, at: "2026-10-04T16:12:00.000Z" };
    const proposals = yes({ given: [{ ...held, proposal: { action: "ACTN-1", ...proposal } }], more: {} });
    const { says: has } = drawn(action, { subject: "ACTN-1", readings: { ...READINGS, proposals } });
    assert.ok(has("screen.action.proposal-not-yet"));
    return has(NONE);
  };
  for (const proposal of [
    { propose: "tier", tier: "file_freely" },
    { propose: "laws", laws: [{ level: "city", citation: "P.E.B.L. § 21", norm: null }] },
    { propose: "seeks", seeks: [] },
  ])
    assert.deepEqual([says({ ...proposal, why: "" }), says({ ...proposal, why: "It is routine." })], [true, false]);
});
