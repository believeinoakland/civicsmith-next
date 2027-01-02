// What a published edition states of a rule, and the team's record doesn't have so any more, whichever way it read: who is
// told that, and who reads beforehand that an edition states it.
import assert from "node:assert/strict";
import { determinationOf, type NormOutcome } from "@civicsmith/slice-determinations";
import { askForDate, attest, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { placed } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { rulesPublished } from "../../contract.ts";
import { caseOf, rulesOf } from "./given.ts";
import { breach, day, foundPublished, overOnly, piece } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;

type Its = Awaited<ReturnType<typeof breach>>;
const readsIn = (w: World, { id }: Its) => value(determinationOf(determinationsOf(w), w.whole(), id)).norms[0]?.reads;
/** An edition that states how the act of a determination stood to its rule, as it reads now. */
async function stated(w: World, its: Its) {
  const given = caseOf(w, its.found);
  given.chosen.rules = rulesOf(w, its.id);
  const over = await given.stands();
  const edition = await its.found.publish({ of: its.found.edition.case, over });
  const rules = (over.determinations ?? []).flatMap((one) => one.rules ?? []);
  const says = rules.flatMap((rule) => ("none" in rule ? [] : [rule.says]));
  const told = async (who: Who) =>
    overOnly(await given.slot.over(await w.as(who), TIPS, edition))?.map(
      (one) => one && [one.is, one.why, one.says, one.determination],
    );
  const carried = async (who: Who) =>
    overOnly(await given.slot.over(await w.as(who), TIPS, edition))?.map((one) => one?.carried ?? null);
  await w.pass(SECOND);
  // Only the newest edition that stands is one on which something may be determined since.
  const on: Its["findings"] = [{ from: "published", ...edition, finding: its.found.question }];
  const turned = (outcome: NormOutcome) => its.determined(outcome, its.act, on);
  return { edition, on, turned, says: says[0] ?? assert.fail("the edition states no outcome"), told, carried };
}

/** Gives the day of the act by a paper more, which nobody has read yet. */
async function unread(w: World, its: Its) {
  const paper = await piece(w, "The signed page was filed on 3 June 2024.");
  const read = { document: paper.document, extent: paragraph(0) };
  const dated = { passage: read, kind: "meeting", value: day("2024-06-03"), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, dated as never);
  await w.done("ann", attest, { event: its.act, attestation: { datedFact, passage: read } } as never);
  await w.pass(DAY + SECOND);
  return paper;
}

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8ghvb1 — Undetermined is a first-class answer
  "each owner is told that an edition states a breach which the record leaves undetermined since a member's act, or shows to be none, and no more once it is shown again":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { says, told, turned } = await stated(w, its);
      assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
      const over = (why: string) => [["breach", why, says, its.id]];
      await turned("unclear");
      assert.deepEqual([await told("ann"), await told("bo")], [over("undetermined"), over("undetermined")]);
      await w.pass(SECOND);
      await turned("noncompliant");
      assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
      await w.pass(SECOND);
      await turned("compliant");
      assert.deepEqual([await told("ann"), await told("bo")], [over("no_breach"), over("no_breach")]);
      // What an unread paper leaves open since isn't told as what the member's act before did.
      await unread(w, its);
      assert.deepEqual([readsIn(w, its), await told("ann"), await told("bo")], ["undetermined", [], []]);
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "an edition that says a rule was followed is told of by the same rule, where the record leaves that undetermined, and as another thing where it shows a breach":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      await its.determined("compliant");
      const { says, told, turned, carried } = await stated(w, its);
      assert.deepEqual(await told("bo"), []);
      await turned("unclear");
      assert.deepEqual(await told("bo"), [["followed", "undetermined", says, its.id]]);
      const undetermined = await carried("bo");
      await w.pass(SECOND);
      await turned("noncompliant");
      assert.deepEqual(await told("bo"), [["followed", "breach_shown", says, its.id]]);
      // It is one outcome, of which the docket's last word is asked, and which way it reads now is told beside it.
      assert.deepEqual(await carried("bo"), undetermined);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a breach that only a paper leaves undetermined, unread or limited elsewhere since, is told to nobody, and to whom that paper is withheld it can't be told":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { told } = await stated(w, its);
      const paper = await unread(w, its);
      assert.deepEqual([readsIn(w, its), await told("ann"), await told("bo")], ["undetermined", [], []]);
      await limit(w, paper.document, [DUES]);
      await w.pass(DAY + SECOND);
      assert.deepEqual([readsIn(w, its), await told("ann"), await told("bo")], ["undetermined", [], [null]]);
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "a breach is undetermined once a finding that the newest determination of its line rests on was withdrawn": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { says, told, on: own } = await stated(w, its);
    const other = await foundPublished(w, "Was the contract shown to the auditor?");
    const on = [...own, { from: "published", ...other.edition, finding: other.question } as const];
    await its.determined("noncompliant", its.act, on, { inPlaceOf: its.id });
    assert.deepEqual(await told("bo"), []);
    const withdrawal = { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." } as const;
    await placed(w, other.edition, withdrawal, null);
    assert.deepEqual(await told("bo"), [["breach", "undetermined", says, its.id]]);
  },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever sees a determination reads what the newest edition says by it, its rule, its act or its office, and nobody else reads that it does":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { edition, says } = await stated(w, its);
      const things = [its.id, its.norm, its.act, its.office, its.found.question];
      const read = async (who: Who) => (await w.done(who, rulesPublished, { things })).stated;
      const all = await read("bo");
      assert.deepEqual(
        all.map(({ thing, case: of, edition: n, determination, norm, reads, says: words }) => [
          ...[thing, of, n, determination, norm, reads, words],
        ]),
        things
          .slice(0, 4)
          .map((thing) => [...[thing, edition.case, edition.edition, its.id, its.norm, "not_followed", says]]),
      );
      assert.deepEqual(await read("dee"), []);

      // Of an event that the act was joined with, by a paper that not everybody sees, no one else is told.
      const { document } = await bring(w, "It was signed on 3 June 2024.", { limitedTo: [DUES] });
      const dated = { passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2024-06-03") };
      const { id: datedFact } = await w.done("ann", askForDate, { ...dated, method: "read" } as never);
      const { id: hidden } = await w.done("ann", holdEvent, {
        ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { datedFact, passage: null },
      } as never);
      await w.pass(SECOND);
      await w.done("ann", mergeEvents, { keep: its.act, absorb: hidden, reason: "They are one signing." });
      await w.pass(SECOND);
      const by = async (who: Who, thing: string) =>
        (await w.done(who, rulesPublished, { things: [thing] })).stated.map((one) => one.thing);
      assert.deepEqual([await by("ann", hidden), await by("bo", hidden)], [[hidden], []]);
      assert.deepEqual(await by("bo", its.act), [its.act]);
      assert.equal(await w.refused("bo", rulesPublished, { things: Array(51).fill(its.id) }), "too_many");
      await placed(w, edition, { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." }, null);
      assert.deepEqual(await read("bo"), []);
    },
});
