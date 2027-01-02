// What a case is given once an event was withdrawn as recorded by mistake: the same for every owner, whether or not a paper
// of another project, which one of them doesn't see, still holds that event.
import assert from "node:assert/strict";
import { endCure, linkCure } from "@civicsmith/slice-breach-effects";
import { determinationLine, supersede } from "@civicsmith/slice-determinations";
import {
  addParticipant,
  askForDate,
  attest,
  bringEventBack,
  eventsConcerning,
  withdrawEvent,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf } from "@civicsmith/world-determinations";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome } from "../../contract.ts";
import { caseOf, readsOf } from "./given.ts";
import { breach, carrying, cured, day, harm, piece, putRight, says } from "./support.ts";
import { world } from "./world.ts";

const withdrawing = async (w: World, who: Who, event: string) => {
  await w.pass(SECOND);
  await w.done(who, withdrawEvent, { event, reason: "It was entered by mistake." });
};
type Given = ReturnType<typeof caseOf>;
/** What each owner is given: how the rules read, which is left out and why, and whether something is out of their sight. */
const toldOf = async (given: Given) => {
  const all = [];
  for (const who of ["ann", "bo"] as const) {
    const made = await given.read(who);
    const left = made?.notGiven.map(({ why }) => why);
    all.push([readsOf(made), left, made?.whyOut.map(({ why }) => why), made?.outcomes.length, made?.unseen]);
  }
  return all;
};
/** Has a paper that bo doesn't see hold an event too. */
async function hiddenHolds(w: World, event: string): Promise<void> {
  const paper = await piece(w, "The contract was signed on 3 June 2024.", DUES);
  const passage = { document: paper.document, extent: paragraph(0) };
  const read = { passage, kind: "meeting", value: day("2024-06-03"), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
}
const twice = (one: unknown) => [one, one];

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  "an act whose event was withdrawn is in no case, and each owner is told that, whether or not a hidden paper holds the event":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      await hiddenHolds(w, its.act);
      const given = caseOf(w, its.found);
      const stands = [[["not_followed"]], [], [], 0, false];
      assert.deepEqual(await toldOf(given), twice(stands));
      await given.moved();
      assert.equal(await given.moved(), false);

      const gone = [[], ["event_withdrawn"], [], 0, false];
      await withdrawing(w, "bo", its.act);
      assert.deepEqual(await toldOf(given), twice(gone));
      assert.deepEqual([await given.moved(), await given.moved()], [true, false]);
      await withdrawing(w, "ann", its.act);
      assert.deepEqual(await toldOf(given), twice(gone));
      await w.pass(SECOND);
      await w.done("bo", bringEventBack, { event: its.act });
      assert.deepEqual(await toldOf(given), twice(stands));
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a determination made since a member withdrew the act's event is told to them as out of their sight, and never by an outcome":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      await hiddenHolds(w, its.act);
      const addressed = await harm(w, its);
      await putRight(w, its, addressed);
      await w.done("ann", carryOutcome, carrying({ addressed }, its));
      await withdrawing(w, "bo", its.act);
      await w.pass(SECOND);
      const act = { event: its.act, office: its.office, shownBy: [its.minutes] };
      const norms = [{ norm: its.norm, portion: null, rows: [] }];
      const by = { act, findings: its.findings, norms, cause: null, comparison: null };
      const made = await w.done("ann", supersede, { determination: its.id, by, reason: says("Anew.") });
      const given = caseOf(w, its.found);
      given.chosen.also.add(its.id);
      const told = async (who: Who) => {
        const read = await given.read(who);
        const left = read?.notGiven.map(({ determination, why }) => [determination, why]);
        return [left, read?.whyOut.map(({ determination, why }) => [determination, why]), read?.unseen];
      };
      const [first, second] = [its.id, made.determination];
      const gone = "event_withdrawn";
      const toAnn = [
        [
          // The first is asked of still, since not all of the project are told that another took its place (slice/determinations).
          [first, "replaced"],
          [second, gone],
        ],
        [[second, gone]],
        false,
      ];
      assert.deepEqual([await told("ann"), await told("bo")], [toAnn, [[[first, gone]], [[first, gone]], true]]);
    },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a breach is in no case while the event behind its undoing is withdrawn, whoever still holds that, and is stated without it once the link was ended":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const letter = await canceled(w, { on: "2024-08-04", by: its.office });
      const undone = await passage(w, letter.document, 0);
      const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null };
      const { cure } = (await w.done("ann", linkCure, linking)).cure;
      await w.done("ann", carryOutcome, carrying({ cure }, its));
      // That the office wrote the letter is told by its event; and a paper of ann's other project says so to her alone, which
      // isn't the letter's own word.
      const days = { from: "2024-08-04", to: null };
      const read = eventsConcerning(timeOf(w), await w.as("ann"), its.office as never, ["termination"], 100, days);
      const own = (read.ok ? read.value.events : []).at(-1) ?? assert.fail("the letter tells of an event");
      const by = own.attestations[0]?.by;
      assert.ok(by !== undefined && "datedFact" in by);
      const paper = await piece(w, "The office wrote that letter.", DUES);
      const hidden = { document: paper.document, extent: paragraph(0) };
      const attestation = { datedFact: by.datedFact, passage: hidden };
      const held = await w.done("ann", attest, { event: own.id, attestation } as never);
      const known = new Set<string>(own.attestations.map(({ id }) => id));
      const added = held.attestations.find(({ id }) => !known.has(id))?.id ?? assert.fail("it isn't attested anew");
      const author = { event: own.id, entity: its.office, role: "author", attestation: added, vote: null };
      await w.done("ann", addParticipant, author as never);
      const given = caseOf(w, its.found);
      assert.deepEqual(await toldOf(given), twice([[["not_followed"]], [], [], 1, false]));
      await given.moved();

      const gone = [[], ["cure_withdrawn"], ["event_withdrawn"], 0, false];
      await withdrawing(w, "bo", own.id);
      assert.deepEqual(await toldOf(given), twice(gone));
      assert.deepEqual([await given.moved(), await given.moved()], [true, false]);
      await withdrawing(w, "ann", own.id);
      assert.deepEqual(await toldOf(given), twice(gone));
      await w.pass(SECOND);
      await w.done("bo", endCure, { cure, why: says("The office never wrote it.") });
      assert.deepEqual(await toldOf(given), twice([[["not_followed"]], [], ["cure_ended"], 0, false]));
    },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a breach that a later act put right is in no case while that act's event is withdrawn, until the link is ended":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const later = await its.kept();
      const cure = await cured(w, its, later);
      const given = caseOf(w, its.found);
      assert.deepEqual(await toldOf(given), twice([[["not_followed"], ["followed"]], [], [], 0, false]));
      const line = determinationLine(determinationsOf(w), later as never);
      await withdrawing(w, "bo", line[0]?.event ?? assert.fail("the later act has an event"));
      assert.deepEqual(await toldOf(given), twice([[], ["cure_withdrawn", "event_withdrawn"], [], 0, false]));
      await w.pass(SECOND);
      await w.done("bo", endCure, { cure, why: says("There was no such act.") });
      assert.deepEqual(await toldOf(given), twice([[["not_followed"]], ["event_withdrawn"], [], 0, false]));
    },
});
