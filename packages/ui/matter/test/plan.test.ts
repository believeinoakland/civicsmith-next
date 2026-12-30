// What the plan screen says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { planOn } from "./plan-drawn.ts";
import { PLAN } from "./plan-given.ts";

// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
// canon:wv4anf — An action plan's states
test("a plan offers its acts to whoever joined its project, and once it is closed only what tidies up", () => {
  const open = planOn().acts;
  for (const act of ["change_plan", "close_plan", "take_up_item", "adopt_option", "comment_on_plan"])
    assert.ok(open.includes(act), act);
  assert.deepEqual(planOn({}, "none").acts, []);
  const closed = { by: "ana", at: PLAN.at, why: PLAN.title, differently: null };
  const left = ["expunge_from_plan", "expunge_option_proposal", "set_option_proposal_aside"];
  assert.deepEqual([...new Set(planOn({ state: "closed", closed }).acts)].sort(), left);
});

// canon:m3nb22 — A count is a disclosure
test("an empty part of a plan of which something is withheld never says that there is none", () => {
  const nothing = { about: [], options: [], checks: [], matters: 0 };
  const none = [
    "screen.plan.matters-none",
    "screen.plan.options-none",
    "screen.plan.scenarios-none",
    "screen.plan.started-none",
  ];
  const whole = planOn(nothing);
  const part = planOn({ ...nothing, withheld: true });
  for (const key of none) {
    assert.ok(whole.says(key), key);
    assert.ok(!part.says(key), key);
  }
  assert.ok(part.says("screen.projects.some-withheld"));
});
