// The first steps of a new team's administrator: whoever isn't alone in the team isn't asked to invite the first member.
// It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { firstSteps } from "../src/home-begin.ts";
import type { HomeView } from "../src/home-seen.ts";

const WAITING: Reading<never> = { is: "waiting" };
/** Whether inviting is among the steps, by what the roster reads. */
const invites = (roster: Reading<readonly { readonly active: boolean }[]>): boolean =>
  (
    keysIn(
      firstSteps({ readings: { identity: WAITING, description: WAITING, roster } } as unknown as HomeView),
    ) as readonly string[]
  ).includes("screen.home.step-invite");

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("inviting is a first step until somebody else is in the team, and for as long as that can't be told", () => {
  const [here, gone] = [{ active: true }, { active: false }];
  assert.ok(invites({ is: "read", value: [here] }) && invites({ is: "read", value: [here, gone] }));
  assert.ok(!invites({ is: "read", value: [here, here] }));
  assert.ok(invites(WAITING) && invites({ is: "unreached" }));
});
