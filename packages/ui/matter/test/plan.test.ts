// What the plan screen says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import type { Answer } from "../src/ops.ts";
import { plan } from "../src/plan.ts";
import { namedByPlan } from "../src/plan-seen.ts";
import { keysNamed } from "../src/things.ts";
import { drawn } from "./drawn.ts";
import { PLAN, type PlanGiven, read } from "./plan-given.ts";

const WAITS: Reading<never> = { is: "waiting" };
/** The plan as it is drawn, what it names still being read, for somebody who joined its project or who didn't. */
const planOn = (change: Partial<PlanGiven> = {}, position: "joined" | "none" = "joined") => {
  const given = read<Answer<"readActionPlan">>({ plan: { ...PLAN, ...change } });
  const each = given.is === "read" ? keysNamed(namedByPlan(given.value)).map(() => WAITS) : [];
  return drawn(plan, {
    subject: "PLAN-1",
    readings: {
      plan: given.is === "read" ? ({ is: "read", value: { given: given.value, each } } as Reading<never>) : WAITS,
      own: read<Answer<"ownProjects">>(
        position === "joined"
          ? [{ project: "PROJ-1", name: "Repairs", position, administrator: false, sight: "hidden", active: true }]
          : [],
      ) as Reading<never>,
      court: read<Answer<"courtNotice">>({ tell: false, told: [] }) as Reading<never>,
    },
  });
};

// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
// canon:wv4anf — An action plan's states
test("a plan offers its acts to whoever joined its project, and nobody any once it is closed", () => {
  const open = planOn().acts;
  for (const act of ["change_plan", "close_plan", "take_up_item"]) assert.ok(open.includes(act), act);
  const closed = { by: "ana", at: PLAN.at, why: PLAN.title, differently: null };
  for (const { acts } of [planOn({}, "none"), planOn({ state: "closed", closed })])
    assert.deepEqual(
      acts.filter((act) => act !== "remind_me_of_option"),
      [],
    );
});

// canon:m3nb22 — A count is a disclosure
test("an empty part of a plan of which something is withheld never says that there is none", () => {
  const nothing = { about: [], options: [], checks: [], matters: 0 };
  const none = ["screen.plan.matters-none", "screen.plan.options-none", "screen.plan.started-none"];
  const whole = planOn(nothing);
  const part = planOn({ ...nothing, withheld: true });
  for (const key of none) {
    assert.ok(whole.says(key), key);
    assert.ok(!part.says(key), key);
  }
  assert.ok(part.says("screen.projects.some-withheld"));
});
