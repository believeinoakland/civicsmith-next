// An AI's own words in a hypothesis that it proposes: told to whoever may see all that its run had read, and gone for good
// once something of that is. Dee, once blind, may not see all of it; the others may.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { followQuestion } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, aiIn, at, DAY, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  expungeFromHypotheses,
  FALSE_ALARMS_MAX,
  hypothesisOf,
  openHypothesisProposals,
  proposeHypothesis,
  readHypothesisProposal,
  registerFalseAlarms,
  setHypothesisAside,
  takeUpHypothesis,
  UNDERSTANDING_PACKAGE,
  understandingExpungedUnderHold,
} from "../../contract.ts";
import { forgets, runsOf } from "./runs.ts";
import { row, understandingOf, world } from "./world.ts";

const AI: Who = { ai: "ann", over: { kind: "record" } };
const SECRET = "The money went to Zanzibar.";
const HOW = "Two payments follow the vote.";
const PART = "It was paid the day after.";
type Taking = ArgsOf<typeof takeUpHypothesis>["taken"];
const UNLAWFUL = { ground: { ground: "unlawful_to_hold" } } as const;
const AS_PROPOSED = { uptake: "as_proposed" } as const;

/** A world whose AI was measured well enough to propose, and a question. */
async function begun(...given: Parameters<typeof world>) {
  const w = world(...given);
  assert.equal(registerFalseAlarms(understandingOf(w), () => FALSE_ALARMS_MAX).ok, true);
  return { w, question: await opened(w, "Who was paid for the lease?") };
}
const makeBlind = (w: World): void => {
  runsOf(w).seesAll = (caller) => caller !== "dee";
};
/** Proposes it, a second after whatever was proposed before. */
const sent = async (w: World, who: Who, question: string, statement: string, how = HOW, contributes = PART) => {
  w.clock.advance(1000);
  const from = [{ matter: { record: row(w, "payment") }, contributes }];
  const proposal = { question, project: null, kind: "other", statement, joins: null, about: [], how, from } as const;
  return (await w.done(who, proposeHypothesis, { request: null, proposal })).proposal ?? assert.fail("it was not held");
};
/** What a caller is told of each, the oldest first: its id and all its words; and of one set aside why it was, and who took
 *  it up. */
const told = async (w: World, who: Who, aside = false) =>
  (await w.done(who, openHypothesisProposals, { question: null, request: null, after: null, limit: 50, aside })).map(
    (one) => [
      ...[one.id, one.proposal.statement, one.proposal.how, one.proposal.from[0]?.contributes],
      ...(one.aside === undefined ? [] : [one.aside.reason, one.taken?.by ?? null]),
    ],
  );
const taking = (proposal: string, taken: Taking = AS_PROPOSED, project: string | null = null) => ({
  ...{ proposal: proposal as never, taken, project, acknowledged: [] },
});
const expunging = (proposal: string) =>
  ({
    what: { acts: [], proposals: [proposal] },
    ...UNLAWFUL,
    reason: "It may not be held.",
  }) as const;

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "to who may not see all that a run had read there is no hypothesis proposed by it, whether its words stand or went":
    async (state, env) => {
      const { w, question } = await begun(state, env);
      const id = await sent(w, AI, question, SECRET);
      const silent = await sent(w, AI, question, "It went to the port.", "", "");
      const own = await sent(w, "cy", question, "It went to the clerk.");
      const all = [
        [id, SECRET, HOW, PART],
        [silent, "It went to the port.", "", ""],
        [own, "It went to the clerk.", HOW, PART],
      ];
      assert.deepEqual(await told(w, "dee"), all);
      for (const who of ["cy", "dee"]) await w.done(who, followQuestion, { question, follow: true });
      const items = async (who: Who) =>
        (await w.items(who, UNDERSTANDING_PACKAGE)).map(({ subject, basis: { derivation } }) => [
          subject.id,
          derivation?.shown === true ? derivation.how.code : null,
        ]);
      const both = [
        [id, "worked_out_from"],
        [silent, "no_explanation"],
      ];
      assert.deepEqual(await items("dee"), both);
      makeBlind(w);
      assert.deepEqual([await told(w, "cy"), await items("cy")], [all, both]);
      assert.deepEqual([await told(w, "dee"), await items("dee")], [[all[2]], []]);
      /** Wherever Dee names it, it is as one that nobody holds. */
      const isUnknown = async () => {
        const after = { question, request: null, after: id, limit: 5 };
        assert.equal(await w.refused("dee", openHypothesisProposals, after), "arguments_malformed");
        assert.equal(await w.refused("dee", readHypothesisProposal, { proposal: id }), "proposal_unknown");
        assert.equal(await w.refused("dee", takeUpHypothesis, taking(id)), "proposal_unknown");
        assert.equal(await w.refused("dee", setHypothesisAside, { proposal: id, reason: null }), "proposal_unknown");
        assert.equal(await w.refused("dee", expungeFromHypotheses, expunging(id)), "nothing_there");
      };
      await isUnknown();
      // Why it was set aside may quote it, and goes with it.
      await w.done("ann", setHypothesisAside, { proposal: id, reason: "Not Zanzibar." });
      assert.deepEqual(await told(w, "cy", true), [[id, SECRET, HOW, PART, "Not Zanzibar.", null]]);
      assert.deepEqual(await told(w, "dee", true), []);
      await w.done("ann", expungeFromHypotheses, expunging(id));
      await isUnknown();
      const { proposed, decided } = await w.done("cy", readHypothesisProposal, { proposal: id });
      assert.deepEqual([proposed, decided.map((one) => one.did === "set_aside" && one.aside.reason)], [null, [null]]);
      assert.deepEqual(w.keeps(UNDERSTANDING_PACKAGE, "Zanzibar"), []);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what a member took as it was proposed, or left as it was in an edit, is theirs, for who sees that they took it":
    async (state, env) => {
      const { w, question } = await begun(state, env);
      const tips = w.here.projects.get(TIPS) ?? assert.fail("there is no such project");
      tips.hidden = true;
      const next = () => sent(w, AI, question, SECRET);
      const [whole, left, changed, hidden] = [await next(), await next(), await next(), await next()];
      const limited = await next();
      for (const proposal of [whole, left, changed, hidden, limited])
        await w.done("cy", setHypothesisAside, { proposal, reason: "Not yet." });
      makeBlind(w);
      assert.deepEqual(await told(w, "dee", true), []);
      const content = { kind: "other", joins: null, about: [{ record: row(w, "vote") }] } as const;
      await w.done("ann", takeUpHypothesis, taking(whole));
      await w.done(
        "ann",
        takeUpHypothesis,
        taking(left, { uptake: "edited", content: { ...content, statement: SECRET } }),
      );
      const words = { uptake: "own_words", content: { ...content, statement: "It went abroad." } } as const;
      const { hypothesis } = await w.done("ann", takeUpHypothesis, taking(changed, words));
      await w.done("bo", takeUpHypothesis, taking(hidden, AS_PROPOSED, TIPS));
      // Ann says the same sentence of something that Dee doesn't see, so Dee is told of neither.
      const apart = { ...content, about: [{ record: row(w, "limited", [[TIPS]]) }], statement: SECRET };
      await w.done("ann", takeUpHypothesis, taking(limited, { uptake: "edited", content: apart }));
      assert.deepEqual(await told(w, "dee", true), [
        [whole, SECRET, HOW, PART, null, "ann"],
        [left, SECRET, "", "", null, "ann"],
      ]);
      // Cy reads their own reason, and is told of the hidden project's act by nothing.
      assert.deepEqual(
        (await told(w, "cy", true)).map(([id, statement, , , reason, by]) => [id, statement, reason, by]),
        [
          [whole, SECRET, "Not yet.", "ann"],
          [left, SECRET, "Not yet.", "ann"],
          [changed, SECRET, "Not yet.", "ann"],
          [hidden, SECRET, "Not yet.", null],
          [limited, SECRET, "Not yet.", "ann"],
        ],
      );
      // The hypothesis is the member's, and says from which proposal it came; that answers as none.
      const seen = hypothesisOf(understandingOf(w), await w.as("dee"), hypothesis.hypothesis);
      assert.ok(seen.ok && seen.value.fromSystem?.proposal === changed);
      assert.equal(await w.refused("dee", readHypothesisProposal, { proposal: changed }), "proposal_unknown");

      // A document that the edit alone named is gone, and every word on it: the same sentence is told no more by this either.
      const { document } = await bring(w, "The Board approved the lease.\n");
      const named = await next();
      const more = { ...content, about: [{ record: document }], statement: SECRET };
      await w.done("ann", takeUpHypothesis, taking(named, { uptake: "edited", content: more }));
      const { proposed } = await w.done("dee", readHypothesisProposal, { proposal: named });
      assert.equal(proposed?.proposal.statement, SECRET);
      const why = { ...UNLAWFUL, reason: "It is unlawful." };
      await w.done("ann", expungeDocument, { document, ...why });
      assert.equal(await w.refused("dee", readHypothesisProposal, { proposal: named }), "proposal_unknown");
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const { w, question } = await begun(state, env);
      const before = await sent(w, AI, question, "It read little by then.");
      w.clock.advance(1000);
      const from = at(w.clock.now());
      await sent(w, AI, question, SECRET);
      const aside = await sent(w, AI, question, SECRET);
      const whole = await sent(w, AI, question, "It went to the clerk.");
      const left = await sent(w, AI, question, "It went to the port.", "It was Zanzibar's.", "It names Zanzibar.");
      const changed = await sent(w, AI, question, SECRET);
      const own = await sent(w, "cy", question, "It is ours.");
      for (const proposal of [aside, whole, left])
        await w.done("ann", setHypothesisAside, { proposal, reason: "Not Zanzibar." });
      const content = { kind: "other", joins: null, about: [] } as const;
      const edited = (statement: string): Taking => ({ uptake: "edited", content: { ...content, statement } });
      await w.done("bo", takeUpHypothesis, taking(whole));
      await w.done("bo", takeUpHypothesis, taking(left, edited("It went to the port.")));
      await w.done("bo", takeUpHypothesis, taking(changed, edited("It went abroad.")));

      w.here.hold = true;
      const kept = await forgets(w, from, "confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.equal((await told(w, "ann", true)).length, 3);
      assert.deepEqual(await forgets(w, from, "unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(w.keeps(UNDERSTANDING_PACKAGE, "Zanzibar"), []);
      assert.deepEqual(
        (await told(w, "ann")).map(([id]) => id),
        [before, own],
      );
      assert.deepEqual(await told(w, "ann", true), [
        [whole, "It went to the clerk.", HOW, PART, null, "bo"],
        [left, "It went to the port.", "", "", null, "bo"],
      ]);
      const { expunged } = understandingExpungedUnderHold(understandingOf(w), null, 50);
      assert.deepEqual(
        expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[null, "unlawful_to_hold", "ann", "in_place"]],
      );
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgets(w, from, "unlawful_to_hold"), { ok: true, value: false });
      assert.equal(understandingExpungedUnderHold(understandingOf(w), null, 50).expunged.length, 1);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's own words that a member removes as confidential are kept while a hold stands anywhere in the team, and a member's go":
    async (state, env) => {
      const { w, question } = await begun(state, env);
      const open = await sent(w, aiIn(TIPS), question, SECRET);
      const left = await sent(w, aiIn(TIPS), question, "It went to the port.", "It was Zanzibar's.");
      await w.done("bo", setHypothesisAside, { proposal: left, reason: "It came late." });
      const content = { kind: "other", joins: null, about: [], statement: "It went to the port." } as const;
      await w.done("ann", takeUpHypothesis, taking(left, { uptake: "edited", content }));
      runsOf(w).seesAll = (caller) => caller !== "bo";

      const removes = (who: Who, proposal: string) =>
        w.refused(who, expungeFromHypotheses, { ...expunging(proposal), ground: { ground: "confidential" } });
      const kept = (...says: readonly string[]) => says.map((one) => w.keeps(UNDERSTANDING_PACKAGE, one).length > 0);
      w.here.hold = "elsewhere";
      assert.equal(await removes("ann", open), "hold_in_place");
      // Bo is told what Ann made hers, and his own reason; what the AI wrote beneath is told to nobody from then on.
      assert.equal(await removes("bo", left), "accepted");
      assert.deepEqual(kept("It came late.", "It was Zanzibar's."), [false, true]);
      assert.deepEqual([await told(w, "bo", true), await told(w, "ann", true)], [[], []]);
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.deepEqual(kept("It was Zanzibar's.", SECRET), [false, true]);
      assert.equal(await removes("ann", open), "accepted");
      assert.deepEqual(kept("Zanzibar"), [false]);
    },
});
