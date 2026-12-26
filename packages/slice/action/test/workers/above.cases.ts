// The acts that join the transaction of a package above.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, TIPS, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { actionsHeld, createFor, entryOf, linkMatter } from "../../contract.ts";
import { above, actionsOf, received, sent, started, states, world } from "./world.ts";

const EVERY = {
  ...{ project: null, kind: null, state: null, move: null, to: null, restsOn: null },
  basisMoved: false,
} as const;
const PLAN = { plan: id("PLAN-2026-aaaaaaaaaaaaaaaa"), option: "first" };

export const Cases = casesObject({
  // canon:99rc80 — How the parts of Action connect
  // canon:6yerxn — A member takes every act that commits the team
  "an action started from a plan lands with it or not at all, and is judged as any": async (state, env) => {
    const w = world(state, env);
    const actions = actionsOf(w);
    const office = await entity(w, "office", "Harbour Master");
    const count = async () => value(actionsHeld(actions, await w.as("ann"), EVERY, null, 10)).items.length;
    const refused = await above(w, "ann", (tx, ctx) =>
      createFor(actions, tx, ctx, states(office, { claimsBreach: true }), PLAN),
    );
    assert.equal(refused.ok, false);
    const later = await above(w, "ann", (tx, ctx) => {
      value(createFor(actions, tx, ctx, states(office), PLAN));
      return { ok: false, code: "plan_moved" } as const;
    });
    assert.deepEqual([later.code, await count()], ["plan_moved", 0]);
    const outsider = await above(w, "cy", (tx, ctx) => createFor(actions, tx, ctx, states(office), PLAN));
    assert.equal(outsider.ok, false);
    value(await above(w, "ann", (tx, ctx) => createFor(actions, tx, ctx, states(office), PLAN)));
    assert.equal(await count(), 1);
  },
  // canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
  "a matter arises from a reply once, and from no letter of the team's": async (state, env) => {
    const w = world(state, env);
    const actions = actionsOf(w);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"), { project: TIPS });
    const sending = (await sent(w, action)).entry;
    const reply = (await received(w, action)).entry;
    // Any thing that the record holds stands in for a matter of a plan.
    const { document: matter } = await bring(w, "What the reply may itself break.");
    const link = (entry: string, who = "ann") =>
      above(w, who, (tx, ctx) => linkMatter(actions, tx, ctx, id(entry), matter));
    value(await link(reply));
    value(await link(reply));
    assert.deepEqual(value(entryOf(actions, await w.as("ann"), reply)).arisen, [{ matter }]);
    assert.deepEqual([(await link(sending)).ok, (await link(reply, "cy")).ok], [false, false]);
  },
});
