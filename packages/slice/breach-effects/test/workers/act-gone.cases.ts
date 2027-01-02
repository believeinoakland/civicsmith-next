// How a cure and a harm read to a member once every paper was removed for good by which they knew an act that these go by:
// as far as they were told of them before, and the same whether or not a paper of another project, which that member
// doesn't see, attests the act still. And that a day which its words don't give orders no two acts.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import {
  askForDate,
  attest,
  chooseGoverning,
  eventDocuments,
  holdEventFound,
  readEvent,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { daysReadOf, timeOf } from "@civicsmith/world/substrate-time";
import { canceled, judged } from "@civicsmith/world-determinations/cases";
import { breachEnded, consequencesOf, endCure, linkCure } from "../../contract.ts";
import { begun, day, event, partOf, recorded, says, seenBy } from "./support.ts";
import { breachEffectsOf, world } from "./world.ts";

/** An act that papers alone attest: one in the words given, and what is laid before the rule's questions as it is judged. The
 *  words are of no kind that a question names ("signed" is), else the paper, laid nowhere, would leave it not known. */
async function onPaper(w: World, words: string, on: string) {
  const { document } = await bring(w, `${words} on ${on}.`);
  const passage = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage, directness: "direct", where: null, concerns: [], within: null },
    date: { passage, kind: "meeting", value: day(on), method: "read" },
  } as never);
  return { act: id as string, document: document as string };
}
/** Has an event dated by a paper in the words given, and answers the attestation. */
async function dated(w: World, its: string, words: string, on: string, isHidden = false): Promise<string> {
  const { document } = await bring(w, words);
  if (isHidden) await limit(w, document, [DUES]);
  const passage = { document, extent: paragraph(0) };
  const known = new Set((await w.done("ann", readEvent, { event: its })).attestations.map(({ id }) => id));
  const read = { passage, kind: "meeting", value: day(on), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  const held = await w.done("ann", attest, { event: its, attestation: { datedFact, passage } } as never);
  return held.attestations.find(({ id }) => !known.has(id))?.id ?? assert.fail("it isn't attested anew");
}
/** Removes for good every paper that attests an act and that everybody sees, the one that was laid for it last: the norm
 *  reads as it did until then. `hides` has another paper, which bo doesn't see, attest it first. */
async function goes(w: World, { act, document }: Awaited<ReturnType<typeof onPaper>>, hides: string | null) {
  const papers = value(eventDocuments(timeOf(w), w.whole(), act)).map(String);
  if (hides !== null) await dated(w, act, `Of our other project: ${hides}.`, hides, true);
  await w.pass(SECOND);
  for (const one of [document, ...papers.filter((each) => each !== document)]) {
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: one, ground, reason: "It names a child." } as never);
    await w.settle();
  }
}
/** How the cures of a breach read to bo, and what settles each norm of it. */
async function toldBo(w: World, id: string) {
  const { curedBy, norms } = await seenBy(w, id, "bo");
  const ended = breachEnded(breachEffectsOf(w), await w.as("bo"), id as never, norms);
  return {
    cures: curedBy.map((one) => [one.stands, one.because, one.part?.key ?? null]),
    restored: ended?.restored.map(({ by }) => by),
  };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "a harm and a cure of an act, or by one, whose papers are gone are told still, and that they went, whatever a hidden paper holds":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, office } = await begun(w);
      const norm = { norm: its.norm, portion: null, why: null };
      for (const isHeld of [false, true]) {
        const act = await onPaper(w, isHeld ? "The clerk made the award" : "The award was made", "2026-06-03");
        const breach = await judged(w, { ...of, event: act.act }, "noncompliant");
        await recorded(w, breach, partOf(its));
        const { piece } = await canceled(w, { on: "2026-08-04", by: office });
        await w.done("ann", linkCure, { ...norm, breach, cure: { undone: piece } });
        assert.deepEqual(await toldBo(w, breach), { cures: [[true, null, "approval"]], restored: ["cure"] });
        await goes(w, act, isHeld ? "2026-06-03" : null);
        assert.deepEqual(await toldBo(w, breach), { cures: [[false, "act_gone", null]], restored: [null] });
        const harm = await w.done("bo", consequencesOf, { determination: breach });
        assert.deepEqual(
          [harm.parts.map((one) => [one.breachReads, one.part, one.stirred]), harm.totals, harm.addressed],
          [[["undetermined", null, ["act_gone"]]], [], "not_addressed"],
        );

        const again = await judged(w, { ...of, event: await event(w, day("2026-06-03")) }, "noncompliant");
        const later = await onPaper(w, isHeld ? "The clerk ordered the work" : "The work was ordered", "2026-09-10");
        const by = await judged(w, { ...of, event: later.act }, "compliant");
        const { cure } = await w.done("ann", linkCure, { ...norm, breach: again, cure: { by } });
        await goes(w, later, isHeld ? "2026-09-10" : null);
        assert.deepEqual(await toldBo(w, again), { cures: [[false, "act_gone", "approval"]], restored: [null] });
        // `endCure` asks that bo sees the cure and has joined the project.
        const ended = await w.done("bo", endCure, { cure: cure.cure, why: says("There is another.") });
        assert.deepEqual([ended.cure.ended?.why.words, ended.cure.because], ["There is another.", null]);
      }
    },

  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a cure by a later act stands though a day that no paper gives would put it first, and falls by one that a paper gives":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, act } = await begun(w);
      const breach = await judged(w, of, "noncompliant");
      const by = await judged(w, { ...of, event: await event(w, day("2026-08-10")) }, "compliant");
      await w.done("ann", linkCure, { breach, norm: its.norm, portion: null, cure: { by }, why: null });
      const governs = (attestation: string) =>
        w.done("ann", chooseGoverning, { event: act, attestation, reason: "It was there." });
      const stands = async () => (await seenBy(w, breach)).curedBy.map((one) => [one.stands, one.because]);
      daysReadOf(w).gives = () => false;
      // Papers of another project, which count for the order and not for how the rule reads here.
      await governs(await dated(w, act, "The register names no day.", "2026-09-01", true));
      assert.deepEqual(await stands(), [[true, null]]);
      daysReadOf(w).gives = () => true;
      await dated(w, act, "The ledger: 2026-09-01.", "2026-09-01", true);
      assert.deepEqual(await stands(), [[false, "order_untold"]]);
    },
});
