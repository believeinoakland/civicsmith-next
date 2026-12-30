// What a machine proposes in analysis is its own words: told by all that its run had read, and removed for good once
// something of that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ANALYSIS_PROPOSALS_PACKAGE,
  acceptAnalysisProposal,
  analysisProposalsExpungedUnderHold,
  openAnalysisProposals,
  proposeToAnalysis,
  setAsideAnalysisProposal,
} from "../../contract.ts";
import { act, column, counting, looked, refusedWith, rowsOf, table, value, type World, world, wrote } from "./world.ts";

const CSV = "office,closed\r\nClerk,yes\r\nPorts,no\r\n";
const recipeFor = (key: string, question: string) => {
  const { recipe } = counting({ table: key });
  return { recipe: { ...recipe, question } };
};
const propose = async (w: World, proposal: unknown) =>
  (await looked(w, proposeToAnalysis, { request: null, proposal }, w.ctx.assistant)).proposal;
const listed = async (w: World, ctx: CallContext, aside = false) =>
  (await looked(w, openAnalysisProposals, { request: null, after: null, limit: 9, aside }, ctx)).items;
const asProposed = { taken: { uptake: "as_proposed" }, reason: "It counts what I asked." };

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "what a machine proposes is as one not held to whoever may not see all that its run had read": async (s) => {
    const w = await world(s);
    for (const member of ["ann", "bo"]) w.suggesting.add(member);
    w.reads.seen =
      ({ caller }) =>
      () =>
        caller !== "bo";
    const { key } = value(await table(w, CSV, [column("office"), column("closed")])).written;
    const [first, second] = [
      await propose(w, recipeFor(key, "How many offices?")),
      await propose(w, { types: { table: key, columns: [column("office"), column("closed", "boolean")] } }),
    ];
    const ids = async (ctx: CallContext, aside = false) => (await listed(w, ctx, aside)).map(({ id }) => id);
    assert.deepEqual([await ids(w.ctx.ann), await ids(w.ctx.bo)], [[first, second], []]);
    const after = { request: null, after: first, limit: 9 };
    refusedWith(await act(w, openAnalysisProposals, after, w.ctx.bo), "position_malformed");
    refusedWith(
      await act(w, setAsideAnalysisProposal, { proposal: first, reason: null }, w.ctx.bo),
      "proposal_unknown",
    );
    refusedWith(await act(w, acceptAnalysisProposal, { proposal: first, ...asProposed }, w.ctx.bo), "proposal_unknown");
    await wrote(w, setAsideAnalysisProposal, { proposal: first, reason: "The letter counts others." });
    assert.deepEqual([await ids(w.ctx.ann, true), await ids(w.ctx.bo, true)], [[first], []]);
    // What a member took as it was is theirs; why it had been set aside may still quote what its run had read.
    await wrote(w, acceptAnalysisProposal, { proposal: first, ...asProposed });
    const reasons = async (ctx: CallContext) => (await listed(w, ctx, true)).map(({ aside }) => aside?.reason);
    assert.deepEqual([await reasons(w.ctx.ann), await reasons(w.ctx.bo)], [["The letter counts others."], [null]]);
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a machine proposed goes for good from an instant on, but what a member took as it was": async (s) => {
    const w = await world(s);
    w.suggesting.add("ann");
    const { key } = value(await table(w, CSV, [column("office"), column("closed")])).written;
    const before = await propose(w, recipeFor(key, "Asked early on?"));
    w.clock.set(w.clock.now() + 5);
    const from = new Date(w.clock.now()).toISOString() as never;
    const hushed = (n: number) => propose(w, recipeFor(key, `Hush ${n}?`));
    const [, aside, taken, edited] = [await hushed(1), await hushed(2), await hushed(3), await hushed(4)];
    const reason = "It says hush.";
    for (const proposal of [aside, taken]) await wrote(w, setAsideAnalysisProposal, { proposal, reason });
    await wrote(w, acceptAnalysisProposal, { proposal: taken, ...asProposed });
    const own = { uptake: "edited", content: recipeFor(key, "How many, of my own?") };
    await wrote(w, acceptAnalysisProposal, { proposal: edited, taken: own, reason: "So I ask." });
    const [given] = wordsForgetters(w.work).filter(({ owner }) => owner === ANALYSIS_PROPOSALS_PACKAGE.name);
    const forget = async (ground: ExpungeGround["ground"], by: string = w.ctx.assistant.caller) => {
      const went = await given?.forget({ by, from }, { ground: { ground } as ExpungeGround, by: w.ctx.ann.caller });
      return went?.ok ? went.value : went?.code;
    };
    w.litigation.stands = true;
    assert.equal(await forget("confidential"), "hold_in_place");
    assert.deepEqual([await forget("unlawful_to_hold", "ann"), await forget("unlawful_to_hold")], [false, true]);
    assert.equal(await forget("unlawful_to_hold"), false);
    assert.equal(analysisProposalsExpungedUnderHold(w.proposals, null, 9).expunged.length, 4);
    assert.deepEqual(
      (await listed(w, w.ctx.ann)).map(({ id }) => id),
      [before],
    );
    assert.deepEqual(
      (await listed(w, w.ctx.ann, true)).map((one) => [one.id, one.aside?.reason]),
      [[taken, null]],
    );
    assert.deepEqual(
      rowsOf(s, "proposal").map(({ id, taken_by }) => [id, taken_by]),
      [
        [before, null],
        [aside, null],
        [taken, "ann"],
        [edited, "ann"],
      ],
    );
    const held = JSON.stringify(rowsOf(s, "held_json"));
    assert.deepEqual(
      ["Asked early on?", "Hush 1?", "Hush 2?", "Hush 3?", "Hush 4?", "of my own?"].map((words) =>
        held.includes(words),
      ),
      [true, false, false, true, false, true],
    );
  },
});
