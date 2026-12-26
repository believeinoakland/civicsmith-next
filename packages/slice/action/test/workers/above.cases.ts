// The acts that join the transaction of a package above.
import assert from "node:assert/strict";
import { writeAction } from "@civicsmith/slice-action-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, TIPS, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { actionsHeld, createFor, entryOf, linkMatter } from "../../contract.ts";
import { above, actionsOf, started, states, words, world, writingOf } from "./world.ts";

const EVERY = {
  ...{ project: null, kind: null, state: null, move: null, to: null, restsOn: null },
  basisMoved: false,
} as const;
const PLAN = { plan: id("PLAN-2026-aaaaaaaaaaaaaaaa"), option: "first" };
const day = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" }) as const;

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
    const none = { note: null, stage: null, answers: null, spokenBy: null, receipt: null, decided: null, fee: null };
    const letter = (is: "sent" | "received") =>
      above(w, "ann", (tx, ctx) =>
        writeAction(writingOf(w), tx, ctx, action, {
          write: "entry",
          entry: {
            ...{ ...none, is, at: day("2026-05-01"), by: null, held: { account: words("A letter.") } },
            ...(is === "sent" ? { saidBy: null, came: null } : { saidBy: "addressee", came: "to_us" }),
            pressure: null,
          },
        }),
      );
    const sent = value(await letter("sent")).entry as string;
    const reply = value(await letter("received")).entry as string;
    // Any thing that the record holds stands in for a matter of a plan.
    const { document: matter } = await bring(w, "What the reply may itself break.");
    const link = (entry: string, who = "ann") =>
      above(w, who, (tx, ctx) => linkMatter(actions, tx, ctx, id(entry), matter));
    value(await link(reply));
    value(await link(reply));
    assert.deepEqual(value(entryOf(actions, await w.as("ann"), reply)).arisen, [{ matter }]);
    assert.deepEqual([(await link(sent)).ok, (await link(reply, "cy")).ok], [false, false]);
  },
});
