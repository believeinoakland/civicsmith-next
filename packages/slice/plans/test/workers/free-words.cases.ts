// What is kept of an AI's words beside the option that a member made of them: what they left as it was, and to whom that is
// theirs; and what goes once something that the run had read went.
import assert from "node:assert/strict";
import type { RunId } from "@civicsmith/kernel-ops";
import { transact } from "@civicsmith/kernel-store";
import type { FreeWords, WorkProposalId } from "@civicsmith/kernel-work";
import { ACTION_PACKAGE } from "@civicsmith/slice-action";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, DAY, value } from "@civicsmith/world";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import {
  type AdoptedFrom,
  adoptedProposal,
  adoptInto,
  expungeFromPlan,
  forgetsProposed,
  type OptionProposal,
  PLANS_PACKAGE,
  planHistory,
  proposedWordsExpungedUnderHold,
} from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { opens, option, plansOf, reads, words, world } from "./world.ts";

/** As the package above says of what an AI proposes, as far as these cases say anything there. */
const FREE: FreeWords = { whole: ["states.summary"], beside: ["why"] };

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:2fvj3r — Expunging
  "an AI's words beside an option go by the option's own origin, all but what a member left as it was": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const about = [
      { determination: one.determination, norm: one.norm, portion: null },
      { question, infraction: false },
    ];
    const { plan } = await opens(w, { project: null, about });
    const [hidden = "", open = ""] = plan.about.map(({ matter }) => matter);
    const plans = plansOf(w);
    const start = at(w.clock.now());
    const proposed = (summary: string, why: string): OptionProposal => ({
      ...{ plan: plan.plan, why, from: [] },
      states: { ...option([open]), summary, detail: null, to: null, dates: [] },
    });
    /** Ann takes a proposal up, for the matters named and in the words given, by an act of the package above. */
    const takes = async (
      what: OptionProposal,
      how: Pick<AdoptedFrom, "uptake" | "left">,
      summary: string,
      serves = [open],
    ) => {
      await deeds.breathe();
      const ctx = await w.as("ann");
      const by = { producedBy: { component: ACTION_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
      const from: AdoptedFrom = {
        ...{ proposal: `proposal-${"0".repeat(32)}` as WorkProposalId, proposed: what, machine: true },
        ...{ run: "RUN-1" as RunId, instructions: null, at: at(w.clock.now()), ...how },
      };
      return value(
        transact(w.holds(ACTION_PACKAGE).store, by, (tx) =>
          adoptInto(plans, tx, ctx, plan.plan, option(serves, { summary: words(summary) }), from),
        ),
      );
    };
    const edited = { uptake: "edited", left: ["states.summary"] } as const;
    const clerk = proposed("Ask the clerk", "The letter names him.");
    const kept = await takes(clerk, edited, "Ask the clerk");
    const wider = await takes(clerk, edited, "Ask the clerk", [hidden, open]);
    const council = proposed("Ask the council", "The letter names it.");
    const whole = await takes(council, { uptake: "as_proposed", left: [] }, "Ask the council");
    const old = await takes(clerk, edited, "Ask the clerk");
    // One adopted before any of it was kept.
    const [table] = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_plans%option'")
      .toArray();
    state.storage.sql.exec(
      `UPDATE "${table?.name}" SET origin = json_remove(origin, '$.at', '$.left') WHERE option = ?`,
      old,
    );

    const [ann, cy] = [await w.as("ann"), await w.as("cy")];
    const has = { proposed: clerk, gone: null };
    assert.deepEqual(adoptedProposal(plans, ann, wider), { ...has, ...edited });
    // Cy doesn't see all that this one names.
    assert.deepEqual(adoptedProposal(plans, cy, wider), { ...has, ...edited, left: [] });
    assert.deepEqual(adoptedProposal(plans, cy, kept), { ...has, ...edited });
    assert.deepEqual(adoptedProposal(plans, ann, old), { ...has, ...edited, left: [] });

    const forget = forgetsProposed(plans, FREE);
    const on = { ground: { ground: "unlawful_to_hold" }, by: actor("ann") } as const;
    const later = at(w.clock.now() + 1000);
    assert.deepEqual(
      [
        value(await forget({ by: "RUN-2", from: start }, on)),
        value(await forget({ by: "RUN-1", from: later }, on)),
        value(await forget({ by: "RUN-1", from: start }, on)),
        value(await forget({ by: "RUN-1", from: start }, on)),
      ],
      [false, false, true, false],
    );
    const left = { proposed: { ...clerk, why: "" }, gone: null, ...edited };
    assert.deepEqual([adoptedProposal(plans, ann, kept), adoptedProposal(plans, ann, wider)], [left, left]);
    assert.deepEqual(adoptedProposal(plans, ann, old), { gone: "expunged", ...edited, left: [] });
    assert.deepEqual(adoptedProposal(plans, ann, whole), {
      ...{ proposed: council, gone: null },
      ...{ uptake: "as_proposed", left: [] },
    });
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an AI's words that a hold elsewhere keeps, once the option's own were expunged, go by themselves after it, with one line in all":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { project: null, about: [{ question, infraction: false }] });
      const [{ matter } = { matter: "" }] = plan.about;
      const plans = plansOf(w);
      const ann = await w.as("ann");
      const by = { producedBy: { component: ACTION_PACKAGE.name, version: "0.1.0" }, actor: ann.caller };
      const takes = async (says: string) => {
        await deeds.breathe();
        const proposed: OptionProposal = {
          ...{ plan: plan.plan, why: "The letter names him.", from: [] },
          states: { ...option([matter]), summary: says, detail: null, to: null, dates: [] },
        };
        const from: AdoptedFrom = {
          ...{ proposal: `proposal-${"0".repeat(32)}` as WorkProposalId, proposed, machine: true },
          ...{ run: "RUN-1" as RunId, instructions: null, at: at(w.clock.now()), uptake: "edited", left: [] },
        };
        const made = value(
          transact(w.holds(ACTION_PACKAGE).store, by, (tx) =>
            adoptInto(plans, tx, ann, plan.plan, option([matter]), from),
          ),
        );
        const act = (await reads(w, plan.plan)).options.find((one) => one.option === made)?.summary.act;
        return act ?? assert.fail("it is an option");
      };
      const [first, second] = [await takes("Ask zanzibar"), await takes("Ask the quagga")];
      const held = () => ["zanzibar", "quagga"].map((word) => w.keeps(PLANS_PACKAGE, word).length > 0);
      const cuts = (act: string, ground: "confidential" | "unlawful_to_hold") =>
        w.done("ann", expungeFromPlan, { what: [{ act }], ground: { ground }, reason: "It names a tenant." });
      const lines = async () =>
        (await w.done("ann", planHistory, { plan: plan.plan, decisions: false, after: null, limit: 50 })).items.filter(
          ({ did }) => did === "expunged",
        ).length;
      const told = () =>
        proposedWordsExpungedUnderHold(plans, null, 10).expunged.map(({ ground, by: who, hold }) => [
          ground,
          who,
          hold,
        ]);

      // It stands on another plan than this.
      w.here.hold = "another";
      await cuts(first, "confidential");
      await cuts(second, "confidential");
      w.clock.advance(2 * DAY);
      await w.settle();
      assert.deepEqual([held(), await lines(), told()], [[true, true], 2, []]);
      // On another ground it goes at once, and whoever placed the hold is owed word of it.
      await cuts(second, "unlawful_to_hold");
      const word = [["unlawful_to_hold", "ann", "in_place"]];
      assert.deepEqual([held(), await lines(), told()], [[true, false], 2, word]);
      w.here.hold = false;
      w.clock.advance(2 * DAY);
      await w.settle();
      assert.deepEqual([held(), await lines(), told()], [[false, false], 2, word]);
    },
});
