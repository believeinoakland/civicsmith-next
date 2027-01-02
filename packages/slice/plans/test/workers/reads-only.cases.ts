// What an administrator sees of an open project that they haven't joined, by the kinds of bundle as their packages
// declare them: the project's own work, and no paper that is limited to it.
import assert from "node:assert/strict";
import type { CallContext, Sight } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { PLANS_PACKAGE } from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { opens, world } from "./world.ts";

export const Cases = casesObject({
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an administrator sees an open project's determination, action and plan, and not the paper limited to it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const action = await deeds.started(w, one);
    const { plan } = await opens(w, { about: [{ determination: one.determination, norm: one.norm, portion: null }] });
    const paper = await bring(w, "The clerk told me this in confidence.", { limitedTo: [TIPS] });
    const record = w.holds(PLANS_PACKAGE).record();
    const seen = (ctx: CallContext) =>
      [one.determination, action, plan.plan, paper.document].map((thing) => heldAndVisible(record, ctx, thing).ok);
    const dee = await w.as("dee");
    const reads: Sight = { projects: [TIPS], skeleton: [], administers: true, readsOnly: [TIPS] };
    assert.deepEqual(seen(await w.as("bo")), [true, true, true, true]);
    assert.deepEqual(seen({ ...dee, sight: reads }), [true, true, true, false]);
    assert.deepEqual(seen(dee), [false, false, false, false]);
  },
});
