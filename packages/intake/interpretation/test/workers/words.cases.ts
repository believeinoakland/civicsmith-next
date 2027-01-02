// A machine's own words in what it proposes of a document: told by all that its run had read, and removed for good once
// something of that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { type WorkProposalId, wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptReading,
  declineReading,
  INTERPRETATION_PACKAGE,
  openReadingProposals,
  proposeReading,
  type ReadingProposal,
  readingWordsExpungedUnderHold,
} from "../../contract.ts";
import { MINUTE, TIPS, type Who, type World, world } from "./world.ts";

const TEXT = ["CITY COUNCIL", "Subject: Street paving"].join("\n");
const line = (n: number) => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
type Proposes = ReadingProposal["proposes"];
const cleaned = (text: string): Proposes => ({ of: "cleaned", place: line(1), text });
const PARTS: Proposes = {
  of: "parts",
  for: { question: null, project: TIPS },
  parts: [{ part: line(1), quote: "Street paving" }],
};
const AS_PROPOSED = { uptake: "as_proposed" } as const;

const read = async (w: World) => {
  const document = await w.bring(TEXT);
  await w.read(document, "text", TEXT);
  return document;
};
const propose = async (w: World, document: string, proposes: Proposes) => {
  const proposal = { document, machine: { function: "a-model", version: "4" }, proposes };
  const held = await w.done("assistant", proposeReading, { request: null, proposal });
  return held.proposal ?? assert.fail("nothing is held");
};
const listed = async (w: World, who: Who, aside = false) =>
  (await w.done(who, openReadingProposals, { request: null, document: null, after: null, limit: 9, aside })).items;
const ids = async (w: World, who: Who, aside = false) => (await listed(w, who, aside)).map(({ id }) => id);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "what is a machine's own words is as one not held to whoever may not see all that its run had read, and what is the document's is told":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== "bo" || "gone";
      const document = await read(w);
      const own = await propose(w, document, cleaned("Paving, as the letter says."));
      const quoted = await propose(w, document, PARTS);
      assert.deepEqual([await ids(w, "ann"), await ids(w, "bo")], [[quoted, own], [quoted]]);
      const refused = [
        await w.ask("bo", openReadingProposals, { request: null, document: null, after: own, limit: 9 }),
        await w.ask("bo", declineReading, { proposal: own, reason: null }),
        await w.ask("bo", acceptReading, { proposal: own, taken: AS_PROPOSED }),
      ];
      assert.deepEqual(
        refused.map((one) => (one.ok ? null : one.code)),
        ["position_malformed", "proposal_unknown", "proposal_unknown"],
      );
      // Why a member set one aside may quote what the run had read, whatever it proposed.
      await w.done("ann", declineReading, { proposal: quoted, reason: "The letter names another street." });
      const reasons = async (who: Who) => (await listed(w, who, true)).map(({ aside }) => aside?.reason);
      assert.deepEqual([await reasons("ann"), await reasons("bo")], [["The letter names another street."], [null]]);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a machine's words go for good from an instant on, and what a member took up stays theirs": async (state, env) => {
    const w = await world(state, env, { text: true });
    const document = await read(w);
    const before = await propose(w, document, cleaned("Said early on."));
    w.clock.advance(MINUTE);
    const from = new Date(w.clock.now()).toISOString() as never;
    const [, aside, taken, edited] = [
      await propose(w, document, cleaned("Hush one.")),
      await propose(w, document, cleaned("Hush two.")),
      await propose(w, document, cleaned("Hush three.")),
      await propose(w, document, cleaned("Hush four.")),
    ] as [WorkProposalId, WorkProposalId, WorkProposalId, WorkProposalId];
    for (const proposal of [aside, taken]) await w.done("ann", declineReading, { proposal, reason: "It says hush." });
    await w.done("ann", acceptReading, { proposal: taken, taken: AS_PROPOSED });
    const content = { document: document as Id<string>, machine: null, proposes: cleaned("Street paving.") };
    await w.done("ann", acceptReading, { proposal: edited, taken: { uptake: "edited", content } });
    const given = wordsForgetters(w.work).find(({ owner }) => owner === INTERPRETATION_PACKAGE.name);
    const { caller } = await w.as("assistant");
    const { caller: ann } = await w.as("ann");
    const forget = async (ground: ExpungeGround["ground"], by: string = caller) => {
      const went = await given?.forget({ by, from }, { ground: { ground } as ExpungeGround, by: ann });
      return went?.ok ? went.value : went?.code;
    };
    w.litigation.stands = true;
    assert.equal(await forget("confidential"), "hold_in_place");
    assert.deepEqual([await forget("unlawful_to_hold", ann), await forget("unlawful_to_hold")], [false, true]);
    assert.equal(await forget("unlawful_to_hold"), false);
    assert.equal(readingWordsExpungedUnderHold(w.interpreting, null, 9).expunged.length, 4);
    assert.deepEqual([await ids(w, "ann"), await ids(w, "ann", true)], [[before], [taken]]);
    assert.deepEqual(
      ["Said early on.", "Hush one.", "Hush two.", "Hush three.", "Hush four.", "Street paving.", "It says"].map(
        w.holdsWords,
      ),
      [true, false, false, true, false, true, false],
    );
  },
});
