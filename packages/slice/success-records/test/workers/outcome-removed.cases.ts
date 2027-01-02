// What owners are told of an outcome that a published edition states once a paper under it was removed for good: that a
// document was removed, to whoever could see it, and to any other only that the outcome can't be told any more.
import assert from "node:assert/strict";
import { lay } from "@civicsmith/slice-norm-answers";
import { askForDate, attest, holdEvent, holdEventFound, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { carryOutcome, type OutcomeCarriedAsked } from "../../contract.ts";
import { caseOf, rulesOf } from "./given.ts";
import {
  breach,
  carrying,
  cured,
  day,
  event,
  harm,
  laidIn,
  overOnly,
  piece,
  purge,
  putRight,
  recorded,
  stating,
} from "./support.ts";
import { world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;
type Its = Awaited<ReturnType<typeof breach>>;
/** The paper that stands laid as a kind for a determination. */
const laidAs = (w: World, determination: string, kind: string): string =>
  String(laidIn(w, determination).find(({ as }) => as === kind)?.document ?? assert.fail(`no ${kind} is laid`));
/** An edition that states outcomes carried to it, and what each owner is told of them. */
async function carriedOut(w: World, its: Its, all: readonly OutcomeCarriedAsked[]) {
  const carried: string[] = [];
  for (const one of all) carried.push((await w.done("ann", carryOutcome, carrying(one, its))).carried.carried);
  const { slot } = caseOf(w, its.found);
  const edition = await its.found.publish({ of: its.found.edition.case });
  slot.published(TIPS, carried as never, edition);
  const told = async (who: Who) =>
    overOnly(await slot.over(await w.as(who), TIPS, edition))?.map(
      (one) => one && [one.carried, one.is, one.why, one.determination],
    );
  await w.pass(SECOND);
  return { carried, edition, told };
}
/** What each owner is told of an edition that states how the act of a determination stood to its rule. */
async function ruleStated(w: World, its: Its, determination: string) {
  const given = caseOf(w, its.found);
  given.chosen.rules = rulesOf(w, determination);
  const edition = await its.found.publish({ of: its.found.edition.case, over: await given.stands() });
  await w.pass(SECOND);
  return async (who: Who) =>
    overOnly(await given.slot.over(await w.as(who), TIPS, edition))?.map(
      (one) => one && [one.is, one.why, one.determination],
    );
}

/** A determination of an act that one paper alone attests, which is laid before the rule's questions too. */
async function onePaper(w: World, its: Its, outcome: "compliant" | "noncompliant") {
  const { document } = await bring(
    w,
    "Signed on 3 July 2024.\n\nThe total price is £72,000.\n\nThe Supplier is a private company.",
  );
  const by = { document, extent: paragraph(0) };
  const { id: act } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage: by, directness: "direct", where: null, concerns: [] },
    within: null,
    date: { passage: by, kind: "meeting", value: day("2024-07-03"), method: "read" },
  } as never);
  const of = { project: TIPS, event: act, office: its.office, norm: its.norm, portion: null, drafted: null };
  for (const [question, para] of [["over_limit", 1] as const, ["with_public_body", 2] as const]) {
    const laid = { document, as: "signed_contract", marks: [await passage(w, document, 0)], dated: null };
    const lays = { lays: "passage", of: laid, shows: await passage(w, document, para), day: null, votes: null };
    await w.done("ann", lay, { ...of, question, lays } as never);
  }
  return { act, document, determination: await its.determined(outcome, act) };
}
/** An edition that states a breach by such an act. */
async function byOnePaper(w: World) {
  const its = await breach(w);
  const made = await onePaper(w, its, "noncompliant");
  return { ...made, told: await ruleStated(w, its, made.determination) };
}
/** What dates an event by a paper that says when it was signed, one that bo doesn't see where it is hidden. */
async function signedOn(w: World, isHidden: boolean) {
  // Two papers of the same words would be one.
  const words = isHidden ? "It was signed on 3 July 2024." : "The contract was signed on 3 July 2024.";
  const { document } = await bring(w, words, isHidden ? { limitedTo: [DUES] } : {});
  const by = { document, extent: paragraph(0) };
  const dated = { passage: by, kind: "meeting", value: day("2024-07-03"), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, dated as never);
  return { datedFact, passage: by };
}

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a breach left undetermined by a paper limited elsewhere is told to nobody, and once that paper is removed for good to whoever could see it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const told = await ruleStated(w, its, its.id);
      assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
      const contract = laidAs(w, its.id, "signed_contract");
      await limit(w, contract, [DUES]);
      await w.pass(DAY + SECOND);
      assert.deepEqual([await told("ann"), await told("bo")], [[], [null]]);
      await purge(w, contract);
      await w.pass(DAY + SECOND);
      assert.deepEqual([await told("ann"), await told("bo")], [[["breach", "document_removed", its.id]], [null]]);
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:tnxf4b — The removal of cited material is never silent
  "a breach by an act that one paper alone attested is told as undetermined once that paper is removed for good":
    async (state, env) => {
      const w = world(state, env);
      const { document, determination, told } = await byOnePaper(w);
      assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
      await purge(w, document);
      await w.pass(DAY + SECOND);
      const gone = [["breach", "undetermined", determination]];
      assert.deepEqual([await told("ann"), await told("bo")], [gone, gone]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "and no otherwise to an owner who can't see that another paper attests the act still": async (state, env) => {
    const w = world(state, env);
    const { act, document, determination, told } = await byOnePaper(w);
    await w.done("ann", attest, { event: act, attestation: await signedOn(w, true) } as never);
    await w.pass(DAY + SECOND);
    assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
    await purge(w, document);
    // At once, as where no other paper attests it, though what the removal did to the rule isn't noted yet.
    assert.deepEqual(await told("bo"), [["breach", "undetermined", determination]]);
    await w.pass(DAY + SECOND);
    assert.deepEqual(await told("bo"), [["breach", "undetermined", determination]]);
    assert.deepEqual(await told("ann"), [["breach", "document_removed", determination]]);
    // Nor once what the other paper holds of it was withdrawn, which is told to whoever could see that alone.
    await w.done("ann", withdrawEvent, { event: act, reason: "It was entered by mistake." });
    assert.deepEqual(await told("bo"), [["breach", "undetermined", determination]]);
    assert.deepEqual(await told("ann"), [["act", "event_withdrawn", determination]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor where the act was found since to be one with another that this owner may not see": async (state, env) => {
    const w = world(state, env);
    const { act, document, determination, told } = await byOnePaper(w);
    const { datedFact } = await signedOn(w, true);
    const { id: other } = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: other, absorb: act, reason: "They are one signing." });
    await w.pass(SECOND);
    await purge(w, document);
    assert.deepEqual(await told("bo"), [["breach", "undetermined", determination]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor where that other was withdrawn for this owner, who can't see that it is held still and the act is one with it":
    async (state, env) => {
      const w = world(state, env);
      const { act, document, determination, told } = await byOnePaper(w);
      const { id: other } = await w.done("ann", holdEvent, {
        ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { datedFact: (await signedOn(w, false)).datedFact, passage: null },
      } as never);
      await w.done("ann", attest, { event: other, attestation: await signedOn(w, true) } as never);
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: other, reason: "It was entered by mistake." });
      await w.pass(SECOND);
      await w.done("ann", mergeEvents, { keep: other, absorb: act, reason: "They are one signing." });
      await w.pass(SECOND);
      await purge(w, document);
      assert.deepEqual(await told("bo"), [["breach", "undetermined", determination]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "and not to an owner from whom that paper was limited as it went, who reads before and after that it can't be told":
    async (state, env) => {
      const w = world(state, env);
      const { document, determination, told } = await byOnePaper(w);
      await limit(w, document, [DUES]);
      await w.pass(DAY + SECOND);
      assert.deepEqual([await told("ann"), await told("bo")], [[], [null]]);
      await purge(w, document);
      await w.pass(DAY + SECOND);
      assert.deepEqual([await told("ann"), await told("bo")], [[["breach", "undetermined", determination]], [null]]);
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of a success whose only paper was removed an owner who couldn't see that one reads that it is undetermined, and of a harm put right everybody reads why":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const shown = await piece(w, "The minutes: the lease was put to a vote.", DUES);
      const { success } = await recorded(w, stating({ determination: its.id }, [shown.given]));
      const part = await harm(w, its);
      await putRight(w, its, part);
      const { carried, told } = await carriedOut(w, its, [{ success }, { addressed: part }]);
      assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
      await purge(w, shown.document);
      const ofSuccess = (why: string) => [carried[0], "success", why, null];
      assert.deepEqual(
        [await told("ann"), await told("bo")],
        [[ofSuccess("document_removed")], [ofSuccess("undetermined")]],
      );
      await purge(w, its.minutes.document);
      const ofHarm = [carried[1], "addressed", "document_removed", its.id];
      assert.deepEqual(
        [await told("ann"), await told("bo")],
        [
          [ofSuccess("document_removed"), ofHarm],
          [ofSuccess("undetermined"), ofHarm],
        ],
      );
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a cure is told of as its later act is left undetermined by a member's act, and by a paper removed for good": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const act = await event(w, day("2024-09-10"));
    const later = await its.determined("compliant", act);
    const cure = await cured(w, its, later);
    const { carried, edition, told } = await carriedOut(w, its, [{ cure }]);
    assert.deepEqual(await told("bo"), []);
    const on: Its["findings"] = [{ from: "published", ...edition, finding: its.found.question }];
    const over = (why: string) => [[carried[0], "cure", why, its.id]];
    await its.determined("unclear", act, on);
    assert.deepEqual(await told("bo"), over("undetermined"));
    await w.pass(SECOND);
    await its.determined("compliant", act, on);
    assert.deepEqual(await told("bo"), []);
    await purge(w, laidAs(w, later, "confirmed_minutes"));
    await w.pass(DAY + SECOND);
    assert.deepEqual(await told("bo"), over("document_removed"));
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "and as undetermined once the one paper that attested its later act is removed for good": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { document, determination } = await onePaper(w, its, "compliant");
    const { carried, told } = await carriedOut(w, its, [{ cure: await cured(w, its, determination) }]);
    assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
    await purge(w, document);
    const gone = [[carried[0], "cure", "undetermined", its.id]];
    assert.deepEqual([await told("ann"), await told("bo")], [gone, gone]);
  },
});
