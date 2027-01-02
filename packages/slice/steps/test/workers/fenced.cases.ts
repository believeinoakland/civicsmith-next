// What an AI proposed of a step, for a member from whom something that its run had read is kept: an open one is not there,
// and one taken up is told without the AI's words. Bo is that member; Ann and Dee see it all.
import assert from "node:assert/strict";
import { surfaceQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, world } from "./support.ts";

const WHY = "Zanzibar told the clerk.";

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "one taken up in an edit that names what a member may not see stays among those set aside, without why": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open("Was the harbor lease put to a vote?"), await w.open("Who set the dock fees?")];
    const [one, two] = [await w.plan("List every lease", fees), await w.plan("Count the docks", fees)];
    const refers = (step: string, question: string) => ({ propose: "refer", step, question, why: WHY }) as const;
    const propose = async (step: string) =>
      (await w.done("team", C.proposeStep, { request: null, proposal: refers(step, lease) })).proposal ??
      assert.fail("it was not held");
    const [taken, open] = [await propose(one), await propose(two)];
    await w.done("ann", C.declineStep, { proposal: taken, reason: "Not yet." });
    // A question in an AI's words, which Bo isn't told of.
    const from = { instances: [await w.read("The Board met.")], why: WHY };
    const { question } = await w.done("team", surfaceQuestion, { question: "Who audits the harbor?", about: [], from });
    const edited = { uptake: "edited", content: refers(one, question) } as const;
    await w.done("dee", C.acceptStep, { proposal: taken, taken: edited, apart: [], project: null });

    w.here.keptFrom.add("bo");
    const told = async (who: CallerName, aside: boolean) =>
      (await w.done(who, C.openStepProposals, { question: null, request: null, after: null, limit: 9, aside })).map(
        (each) => [each.id, each.proposal.why, each.aside?.reason ?? null, each.taken?.by ?? null],
      );
    assert.deepEqual([await told("ann", false), await told("bo", false)], [[[open, WHY, null, null]], []]);
    assert.deepEqual(
      [await told("ann", true), await told("bo", true)],
      [[[taken, WHY, "Not yet.", "dee"]], [[taken, "", null, "dee"]]],
    );
  },
});
