// Whom the question of a watch whose plan is closed is told to be with, where an administrator alone is left to ask and
// what is watched rests on a paper that they can't see.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { planWatches } from "../../contract.ts";
import { duty, link, PLAN, plan } from "./linked.ts";
import { at, bringLimited, member, START, TIPS, world } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "a duty that rests on a limited paper is asked of no administrator who hasn't joined its project": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.members.set("ann", member()).set("dee", member({ administers: true }));
    const tips = w.here.projects.get(TIPS) ?? assert.fail("no project");
    tips.joined.add("cy");
    const document = await bringLimited(w, TIPS, "The jury recommends that the minutes be published.\n", "bo");
    const cites = { document, extent: { kind: "document", ref: "document" } };
    const of = plan(w, PLAN, { project: null });
    await link(w, "bo", await duty(w, { kind: "recommendation", cites, by: null }, "bo"));
    of.closed = at(START);
    const isAsked = async () => {
      const { items } = await w.done("cy", planWatches, { plan: PLAN, after: null, limit: 9 });
      assert.equal(items.length, 1);
      return items[0]?.asked !== null;
    };
    assert.equal(await isAsked(), true, "bo, who linked it");
    tips.joined.delete("bo");
    assert.equal(await isAsked(), false, "dee sees the project, and not what the duty rests on");
    tips.joined.add("dee");
    assert.equal(await isAsked(), true);
  },
});
