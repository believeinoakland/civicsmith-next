// How a cure and a harm read to a member who withdrew an event that they go by, as recorded by mistake: as far as they were
// told of them before, and the same whether or not a paper of another project, which that member doesn't see, still holds
// the event.
import assert from "node:assert/strict";
import {
  addParticipant,
  askForDate,
  attest,
  bringEventBack,
  eventListed,
  eventsConcerning,
  withdrawEvent,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { canceled, judged } from "@civicsmith/world-determinations/cases";
import { breachEnded, consequencesOf, endCure, linkCure } from "../../contract.ts";
import { begun, day, event, partOf, recorded, says, seenBy } from "./support.ts";
import { breachEffectsOf, world } from "./world.ts";

/** A paper that bo doesn't see. */
async function hidden(w: World, words: string) {
  const { document } = await bring(w, words);
  await limit(w, document, [DUES]);
  return { document, extent: paragraph(0) };
}
/** Has such a paper hold an event on a day. */
async function heldBy(w: World, its: string, on: string): Promise<void> {
  const passage = await hidden(w, `It was done on ${on}.`);
  const { id } = await w.done("ann", askForDate, { passage, kind: "meeting", value: day(on), method: "read" } as never);
  await w.done("ann", attest, { event: its, attestation: { datedFact: id, passage } } as never);
}
/** Bo withdraws an event; `isHeld` says whether it is there still for ann, who sees what he doesn't. */
async function withdrawn(w: World, its: string, isHeld: boolean): Promise<void> {
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: its, reason: "It was never done." });
  assert.equal(eventListed(timeOf(w), await w.as("ann"), its as never) !== null, isHeld);
}
/** How the cures of a breach read to bo, and what settles each norm of it. */
async function toldBo(w: World, id: string) {
  const { curedBy, norms } = await seenBy(w, id, "bo");
  const ended = breachEnded(breachEffectsOf(w), await w.as("bo"), id as never, norms);
  return {
    cures: curedBy.map((one) => [one.stands, one.because, one.withheld, one.part?.key ?? null]),
    restored: ended?.restored.map(({ by }) => by),
  };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a harm and a cure of an act, or by one, whose event was withdrawn are told still, and that it was, whatever a hidden paper holds":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, office } = await begun(w);
      const norm = { norm: its.norm, portion: null, why: null };
      for (const isHeld of [false, true]) {
        const act = await event(w, day("2026-06-03"));
        const breach = await judged(w, { ...of, event: act }, "noncompliant");
        await recorded(w, breach, partOf(its));
        const { piece } = await canceled(w, { on: "2026-08-04", by: office });
        await w.done("ann", linkCure, { ...norm, breach, cure: { undone: piece } });
        const before = { cures: [[true, null, false, "approval"]], restored: ["cure"] };
        assert.deepEqual(await toldBo(w, breach), before);
        if (isHeld) await heldBy(w, act, "2026-06-03");
        await withdrawn(w, act, isHeld);
        // Nothing of how the norm reads now is told, which would differ by the hidden paper.
        assert.deepEqual(await toldBo(w, breach), {
          cures: [[false, "event_withdrawn", false, null]],
          restored: [null],
        });
        const harm = await w.done("bo", consequencesOf, { determination: breach });
        assert.deepEqual(
          [harm.parts.map((one) => [one.breachReads, one.part, one.stirred]), harm.totals, harm.addressed],
          [[["undetermined", null, ["event_withdrawn"]]], [], "not_addressed"],
        );
        await w.pass(SECOND);
        await w.done("bo", bringEventBack, { event: act });
        assert.deepEqual(await toldBo(w, breach), before);

        const again = await judged(w, { ...of, event: await event(w, day("2026-06-03")) }, "noncompliant");
        const later = await event(w, day("2026-09-10"));
        const by = await judged(w, { ...of, event: later }, "compliant");
        const { cure } = await w.done("ann", linkCure, { ...norm, breach: again, cure: { by } });
        if (isHeld) await heldBy(w, later, "2026-09-10");
        await withdrawn(w, later, isHeld);
        assert.deepEqual(await toldBo(w, again), {
          cures: [[false, "event_withdrawn", false, "approval"]],
          restored: [null],
        });
        const ended = await w.done("bo", endCure, { cure: cure.cure, why: says("There was no such act.") });
        assert.deepEqual([ended.cure.ended?.why.words, ended.cure.because], ["There was no such act.", null]);
      }
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever wasn't told of a harm and a cure before is told of none by withdrawing the event": async (state, env) => {
    const w = world(state, env);
    const { of, its, office } = await begun(w);
    for (const isHeld of [false, true]) {
      const act = await event(w, day("2026-06-03"));
      const breach = await judged(w, { ...of, event: act }, "noncompliant");
      await recorded(w, breach, partOf(its));
      const { piece } = await canceled(w, { on: "2026-08-04", by: office });
      await w.done("ann", linkCure, { breach, norm: its.norm, portion: null, why: null, cure: { undone: piece } });
      // Minutes showed since that it was voted on, and are kept from bo.
      await judged(w, { ...of, event: act }, "compliant");
      const { answers } = (await seenBy(w, breach)).norms[0] ?? assert.fail("no norm");
      const shown = answers.find(({ question }) => question === "approved_first")?.laid ?? [];
      await limit(w, shown.find(({ is }) => is === "stands")?.documents[0]?.document ?? "", [DUES]);
      if (isHeld) await heldBy(w, act, "2026-06-03");
      const none = async () => {
        assert.deepEqual(await toldBo(w, breach), { cures: [], restored: [null] });
        const { parts, addressed } = await w.done("bo", consequencesOf, { determination: breach });
        assert.deepEqual([parts, addressed], [[], "undetermined"]);
      };
      await none();
      await withdrawn(w, act, isHeld);
      await none();
    }
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a document isn't told to be the office's own by an event that was withdrawn, whatever a hidden paper says beside it":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, office } = await begun(w);
      for (const isHeld of [false, true]) {
        const breach = await judged(w, { ...of, event: await event(w, day("2026-06-03")) }, "noncompliant");
        const { piece } = await canceled(w, { on: "2026-08-04", by: office });
        await w.done("ann", linkCure, { breach, norm: its.norm, portion: null, why: null, cure: { undone: piece } });
        const days = { from: "2026-08-04", to: null };
        const read = eventsConcerning(timeOf(w), await w.as("ann"), office, ["termination"], 100, days);
        const all = read.ok ? read.value.events : [];
        const own = all.at(-1) ?? assert.fail("the paper tells of an event");
        const by = own.attestations[0]?.by;
        assert.ok(by !== undefined && "datedFact" in by);
        if (isHeld) {
          const attestation = { datedFact: by.datedFact, passage: await hidden(w, "The office wrote that paper.") };
          const { attestations } = await w.done("ann", attest, { event: own.id, attestation } as never);
          const known = new Set(own.attestations.map(({ id }) => id));
          const added = attestations.find(({ id }) => !known.has(id))?.id ?? "";
          const author = { event: own.id, entity: office, role: "author", attestation: added, vote: null };
          await w.done("ann", addParticipant, author);
        }
        await withdrawn(w, own.id, isHeld);
        assert.deepEqual(await toldBo(w, breach), {
          cures: [[false, "not_the_office", false, "approval"]],
          restored: [null],
        });
      }
    },
});
