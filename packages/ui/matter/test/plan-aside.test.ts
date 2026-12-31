// What the plan's page offers to remove of what was proposed and set aside.
import assert from "node:assert/strict";
import test from "node:test";
import { AT } from "./given.ts";
import { planOn } from "./plan-drawn.ts";
import { SUGGESTED } from "./plan-given.ts";

// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("of an option that was set aside and taken up since, only why it had been set aside is offered for removing", () => {
  const [, aside] = SUGGESTED.proposals;
  if (aside === undefined) assert.fail("one is set aside");
  const isOffered = (reason: string | null, taken: Partial<typeof aside>) => {
    const one = { ...aside, aside: { by: "dev", at: AT, reason }, ...taken };
    const { acts } = planOn({}, "joined", {}, undefined, { ...SUGGESTED, proposals: [one] });
    return acts.includes("expunge_option_proposal");
  };
  const since = { became: { option: "OPTION-1" }, taken: { by: "dev", at: AT } };
  assert.deepEqual([isOffered(null, since), isOffered("We have enough photos.", since)], [false, true]);
  assert.ok(isOffered(null, {}), "one that is still set aside has its own words");
});
