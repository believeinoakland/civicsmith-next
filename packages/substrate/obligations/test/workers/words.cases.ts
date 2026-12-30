// An AI's own words in the obligations that it proposes: told by all that its run had read, and removed for good once
// something of that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptObligationsProposal,
  OBLIGATIONS_PACKAGE,
  type ObligationId,
  obligationsExpungedUnderHold,
  openObligationsProposals,
  proposeToObligations,
  readObligation,
  setAsideObligationsProposal,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  entity,
  fields,
  looked,
  norm,
  page,
  refusedWith,
  type World,
  world,
  wrote,
} from "./support.ts";

/** The world with what an AI proposes there: a duty of its own, whose every text says a word, read in an open document. */
async function start(s: DurableObjectState) {
  const w = await world(s);
  const [clerk, n, from] = [await entity(w), await norm(w), page(captured(w))];
  const saying = (word: string) => ({
    fields: fields(clerk, n, { performance: { act: `Do ${word}`, moneyFacts: [], reaches: [] } }),
    ...{ clause: `Clause ${word}`, from, why: `Hush ${word}.` },
  });
  const propose = async (proposal: unknown) =>
    (await looked(w, proposeToObligations, { request: null, proposal }, w.ctx.assistant)).proposal;
  return { w, saying, propose };
}

const list = async (w: World, ctx: CallContext, aside = false) =>
  (await looked(w, openObligationsProposals, { request: null, after: null, limit: 9, aside }, ctx)).items;
const whyOf = async (w: World, obligation: ObligationId, ctx: CallContext) =>
  (await looked(w, readObligation, { obligation, at: "2026-03-01" }, ctx)).proposedBy?.why;
const taking = async (w: World, proposal: string, taken: unknown, ctx = w.ctx.ann) =>
  (await wrote(w, acceptObligationsProposal, { proposal, taken }, ctx)).obligation;
const AS_PROPOSED = { uptake: "as_proposed" };

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what an AI proposes is told, taken up and set aside only by whoever may see all that its run had read; what a member took is theirs":
    async (s) => {
      const { w, saying, propose } = await start(s);
      const asked = new Set<Instant>();
      w.reads.seen =
        ({ caller }) =>
        (made) => {
          asked.add(made.at);
          return caller !== "bo";
        };
      const [first, second, third] = [
        await propose(saying("one")),
        await propose(saying("two")),
        await propose(saying("three")),
      ];
      const ids = async (ctx: CallContext, aside = false) => (await list(w, ctx, aside)).map(({ id }) => id);
      assert.deepEqual([await ids(w.ctx.ann), await ids(w.ctx.bo)], [[first, second, third], []]);
      // It was held at 16:00:00, to the second: what its run read in that second counts as read before.
      assert.deepEqual([...asked], ["2026-03-09T16:00:00.999Z"]);
      const after = { request: null, after: first, limit: 9 };
      refusedWith(await act(w, openObligationsProposals, after, w.ctx.bo), "position_malformed");
      const asProposed = { proposal: first, taken: AS_PROPOSED };
      refusedWith(await act(w, acceptObligationsProposal, asProposed, w.ctx.bo), "proposal_unknown");
      const aside = { proposal: first, reason: null };
      refusedWith(await act(w, setAsideObligationsProposal, aside, w.ctx.bo), "proposal_unknown");

      // Why it was proposed is the member's where they kept it, and still the AI's where they wrote their own.
      const kept = await taking(w, first, AS_PROPOSED);
      const own = { uptake: "edited", content: { ...saying("two"), why: "The charter gives a day." } };
      const rewritten = await taking(w, second, own);
      const whys = async (ctx: CallContext) => [await whyOf(w, kept, ctx), await whyOf(w, rewritten, ctx)];
      assert.deepEqual(await whys(w.ctx.ann), ["Hush one.", "Hush two."]);
      assert.deepEqual(await whys(w.ctx.bo), ["Hush one.", null]);

      await wrote(w, setAsideObligationsProposal, { proposal: third, reason: "It says three." });
      assert.deepEqual([await ids(w.ctx.ann, true), await ids(w.ctx.bo, true)], [[third], []]);
      await taking(w, third, AS_PROPOSED);
      const told = async (ctx: CallContext) =>
        (await list(w, ctx, true)).map((one) => [one.proposal.why, one.aside?.reason, one.taken?.by]);
      // Taken as proposed it is told to all; why it had been set aside may quote what it said, and isn't.
      assert.deepEqual(await told(w.ctx.ann), [["Hush three.", "It says three.", "ann"]]);
      assert.deepEqual(await told(w.ctx.bo), [["Hush three.", null, "ann"]]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI may give no reason, and a member never does": async (s) => {
    const { w, saying, propose } = await start(s);
    const silent = { ...saying("one"), why: "" };
    refusedWith(await act(w, proposeToObligations, { request: null, proposal: silent }), "arguments_malformed");
    const held = await propose(silent);
    assert.deepEqual(
      (await list(w, w.ctx.ann)).map(({ proposal }) => proposal.why),
      [""],
    );
    assert.equal(await whyOf(w, await taking(w, held, AS_PROPOSED), w.ctx.ann), null);
    const reasoned = await propose(saying("two"));
    const emptied = { proposal: reasoned, taken: { uptake: "edited", content: { ...saying("two"), why: "" } } };
    refusedWith(await act(w, acceptObligationsProposal, emptied), "arguments_malformed");
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an AI's words go for good from an instant on, unless a hold keeps them, and what a member made their own stays":
    async (s) => {
      const { w, saying, propose } = await start(s);
      const before = await propose(saying("before"));
      const from = "2026-03-09T16:00:05Z";
      at(w, from);
      await propose(saying("open"));
      const aside = await propose(saying("aside"));
      const taken = await propose(saying("taken"));
      const edited = await propose(saying("edited"));
      await wrote(w, setAsideObligationsProposal, { proposal: aside, reason: "It says hush." });
      await wrote(w, setAsideObligationsProposal, { proposal: taken, reason: "It says hush too." });
      const theirs = await taking(w, taken, AS_PROPOSED);
      const content = { ...saying("edited"), clause: "§ 9", why: "The charter gives a day." };
      const partly = await taking(w, edited, { uptake: "edited", content });

      const [given] = wordsForgetters(w.work).filter(({ owner }) => owner === OBLIGATIONS_PACKAGE.name);
      const forget = async (ground: ExpungeGround, by: string = w.ctx.assistant.caller) => {
        const of = { by, from: instantAt(Date.parse(from), "millisecond") };
        const went = await given?.forget(of, { ground, by: w.ctx.ann.caller });
        return went?.ok ? went.value : went?.code;
      };
      w.litigation.stands = true;
      assert.equal(await forget({ ground: "confidential" }), "hold_in_place");
      assert.equal(await forget({ ground: "unlawful_to_hold" }, "ann"), false, "a name that proposed nothing");
      assert.equal(await forget({ ground: "unlawful_to_hold" }), true);
      assert.equal(await forget({ ground: "unlawful_to_hold" }), false, "nothing is left of it");

      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_obligations"))
          .some((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));
      const gone = ["Hush open", "Do open", "Hush aside", "Do aside", "It says hush", "Hush edited", "Clause edited"];
      for (const words of gone) assert.equal(kept(words), false, words);
      for (const words of ["Hush before", "Hush taken", "Do taken", "Do edited", "§ 9"])
        assert.equal(kept(words), true, words);
      assert.deepEqual(
        (await list(w, w.ctx.ann)).map(({ id }) => id),
        [before],
      );
      assert.deepEqual(
        (await list(w, w.ctx.ann, true)).map((one) => [one.id, one.aside?.by, one.aside?.reason]),
        [[taken, "ann", null]],
      );
      assert.deepEqual([await whyOf(w, theirs, w.ctx.ann), await whyOf(w, partly, w.ctx.ann)], ["Hush taken.", null]);
      // Each proposal that lost something, and the obligation whose why was the AI's still.
      assert.deepEqual(
        obligationsExpungedUnderHold(w.obligations, null, 9).expunged.map(({ over, by, hold }) => [over, by, hold]),
        [0, 1, 2, 3, 4].map(() => [null, "ann", "in_place"]),
      );
    },
});
