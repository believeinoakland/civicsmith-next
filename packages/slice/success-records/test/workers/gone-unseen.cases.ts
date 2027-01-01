// What a case tells its owners of an act once every paper by which they knew it was removed for good: the same whether or not
// a paper out of their sight attests it still, whatever who sees that one does, and whoever prepares the case.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { beginDetermination, supersede } from "@civicsmith/slice-determinations";
import { lay } from "@civicsmith/slice-norm-answers";
import { askForDate, attest, holdEvent, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { carryOutcome } from "../../contract.ts";
import { caseOf, rulesOf } from "./given.ts";
import { breach, carrying, cured, day, harm, purge, putRight, says } from "./support.ts";
import { world } from "./world.ts";

const ON = "2024-07-03";
/** A breach by an act that one paper alone attests, which everybody sees and which is laid before the rule's questions too, so
 *  that judging it brings no other paper of the act. */
async function onePaper(w: World, its: Its, words: string) {
  const says = [words, "The total price is £72,000.", "The Supplier is a private company."];
  const { document } = await bring(w, says.join("\n\n"));
  const by = { document, extent: paragraph(0) };
  const { id: act } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage: by, directness: "direct", where: null, concerns: [] },
    within: null,
    date: { passage: by, kind: "meeting", value: day(ON), method: "read" },
  } as never);
  const of = { project: TIPS, event: act, office: its.office, norm: its.norm, portion: null, drafted: null };
  for (const [question, para] of [["over_limit", 1] as const, ["with_public_body", 2] as const]) {
    const laid = { document, as: "signed_contract", marks: [await passage(w, document, 0)], dated: null };
    const lays = { lays: "passage", of: laid, shows: await passage(w, document, para), day: null, votes: null };
    await w.done("ann", lay, { ...of, question, lays } as never);
  }
  const determination = await its.determined("noncompliant", act as string);
  return { act: act as string, document: document as string, determination };
}
type Its = Awaited<ReturnType<typeof breach>>;
/** What dates an act by a paper of another project, which bo doesn't see. */
async function hidden(w: World) {
  const { document } = await bring(w, `Of our other project: it was signed on ${ON}.`, { limitedTo: [DUES] });
  const passage = { document, extent: paragraph(0) };
  const read = { passage, kind: "meeting", value: day(ON), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  return { datedFact, passage, document: document as string };
}
/** The same answer, with each id in its own place's name, and without the instants at which the two were made. */
const named = (answer: unknown, ids: readonly string[]): unknown =>
  JSON.parse(
    ids
      .reduce((all, id, at) => all.replaceAll(id, `ID-${at}`), JSON.stringify(answer ?? null))
      .replaceAll(/\d{4}-\d\d-\d\dT[\d:.]+Z/gu, "AT"),
  );

/** Two breaches alike on one finding, of two acts, each by a paper of its own; the first is attested by a hidden one too. */
async function twoActs(w: World) {
  const its = await breach(w);
  const one = await onePaper(w, its, `Signed on ${ON}.`);
  const other = await onePaper(w, its, `The clerk signed on ${ON}.`);
  const held = await hidden(w);
  const { datedFact, passage: on } = held;
  await w.done("ann", attest, { event: one.act, attestation: { datedFact, passage: on } } as never);
  await w.settle();
  await w.pass(SECOND);
  const all = [
    { ...one, given: caseOf(w, its.found) },
    { ...other, given: caseOf(w, its.found) },
  ] as const;
  for (const { given, determination } of all) given.chosen.rules = rulesOf(w, determination);
  return { its, held, all };
}
type Act = Awaited<ReturnType<typeof twoActs>>["all"][number];
/** All that a case tells a member of one of them. */
const toldOf = async (
  w: World,
  { given, determination, act, document }: Act,
  who: Who,
  more: readonly string[] = [],
) => {
  const call = await w.as(who);
  const cites = [{ determination: determination as Id<string> }];
  return named(
    [await given.read(who), await given.offices(who), given.slot.sees(call, TIPS, cites, null)],
    [determination, act, document, ...more],
  );
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "a case reads alike for every owner, and waits for none, whether or not a paper that they can't see attests its act":
    async (state, env) => {
      const w = world(state, env);
      const { all } = await twoActs(w);
      const [one, other] = all;
      // `expungeDocument` (intake/withholding) asks no more than that the member may see it; no hold stands here.
      for (const { document } of all) await purge(w, document);
      await w.pass(SECOND);
      const told = await toldOf(w, one, "bo");
      assert.deepEqual(told, await toldOf(w, other, "bo"));
      const read = await one.given.read("bo");
      assert.equal(read?.unseen, false);
      assert.deepEqual(
        read?.determinations.flatMap(({ rules = [] }) => rules.map((rule) => "none" in rule)),
        [true],
        "no outcome is stated by the paper that bo can't see",
      );
      // Who sees that paper gets the same case.
      assert.deepEqual(await toldOf(w, one, "ann"), await toldOf(w, other, "ann"));
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what who sees the hidden paper does since, and its going, neither changes the case nor voids a prepared one": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, held, all } = await twoActs(w);
    const [one, other] = all;
    for (const { document } of all) await purge(w, document);
    await w.pass(SECOND);
    await one.given.read("bo");
    await one.given.moved();
    assert.equal(await one.given.moved(), false);
    // Ann sees the event by the hidden paper, so `supersede` finds it, and the finding is the newest edition's.
    const act = { event: one.act, office: its.office, shownBy: [its.minutes] };
    const norms = [{ norm: its.norm, portion: null, rows: [] }];
    const by = { act, findings: its.findings, norms, cause: null, comparison: null };
    const asked = { determination: one.determination, by, reason: says("Looked at anew.") };
    await w.done("ann", supersede, asked as never);
    await w.settle();
    assert.equal(await one.given.moved(), false);
    assert.deepEqual(await toldOf(w, one, "bo"), await toldOf(w, other, "bo"));
    await purge(w, held.document);
    await w.pass(SECOND);
    assert.equal(await one.given.moved(), false);
    assert.deepEqual(await toldOf(w, one, "bo"), await toldOf(w, other, "bo"));
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an owner who never knew the act waits, also once nothing attests it": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { datedFact, document } = await hidden(w);
    const { id } = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    const { determination } = await w.done("ann", beginDetermination, {
      ...{ project: TIPS, act: { event: id, office: its.office, shownBy: [its.minutes] }, findings: its.findings },
      ...{ norms: [{ norm: its.norm, portion: null, rows: [] }], cause: null, comparison: null },
    } as never);
    const given = caseOf(w, its.found);
    given.chosen.rules = rulesOf(w, determination);
    const told = async () => {
      const read = await given.read("bo");
      const sees = given.slot.sees(await w.as("bo"), TIPS, [{ determination: determination as Id<string> }], null);
      return [read?.unseen, read?.determinations.length, read?.shownNoMore, read?.notGiven, sees];
    };
    assert.deepEqual(await told(), [true, 0, [], [], [false]]);
    await w.pass(SECOND);
    await purge(w, document);
    await w.pass(SECOND);
    assert.deepEqual(await told(), [true, 0, [], [], [false]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  "a harm put right, and a cure by a later act, of such an act are out of the case alike, whoever holds another paper":
    async (state, env) => {
      const w = world(state, env);
      const { its, all } = await twoActs(w);
      const later = await its.kept();
      const told = [];
      const made = [];
      for (const one of all) {
        // `recordConsequence` and `linkCure` ask that the breach reads not followed, and that the later act comes after it.
        const part = await harm(w, its, one.determination);
        await putRight(w, its, part);
        const cure = await cured(w, its, later, one.determination);
        const carried: string[] = [];
        for (const what of [{ addressed: part }, { cure }])
          carried.push((await w.done("ann", carryOutcome, carrying(what as never, its))).carried.carried);
        made.push({ one, carried });
      }
      for (const { document } of all) await purge(w, document);
      await w.pass(SECOND);
      for (const { one, carried } of made) {
        const read = await one.given.read("bo");
        assert.deepEqual(read?.carried, []);
        const own = read?.whyOut.filter((its) => carried.includes(its.carried)) ?? [];
        const gone = read?.shownNoMore.filter((its) => "carried" in its && carried.includes(its.carried)) ?? [];
        told.push(named([own, gone, read?.ended, read?.unseen], [one.determination, ...carried]));
      }
      assert.deepEqual(told[0], told[1]);
      // Ann reads the harm and the cure still, by the hidden paper, and not that the evidence shows them otherwise.
      const [first] = made;
      const read = await first?.one.given.read("ann");
      assert.deepEqual(
        read?.whyOut.map(({ carried, why }) => [carried, why]),
        first?.carried.map((one) => [one, "breach_not_stated"]),
      );
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what an edition states stands to nobody while only a paper that not every owner sees bears it out": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, all } = await twoActs(w);
    const [{ given, determination, act, document }] = all;
    const part = await harm(w, its, determination);
    await putRight(w, its, part);
    const { carried } = (await w.done("ann", carryOutcome, carrying({ addressed: part as never }, its))).carried;
    const edition = await its.found.publish({ of: its.found.edition.case, over: await given.stands() });
    given.slot.published(TIPS, [carried], edition);
    await w.pass(SECOND);
    const over = async (who: Who) =>
      (await given.slot.over(await w.as(who), TIPS, edition))?.map(
        (one) => one && [one.is, "stands" in one ? "stands" : one.why],
      );
    const stands = ["act", "breach", "addressed"].map((is) => [is, "stands"]);
    assert.deepEqual([await over("ann"), await over("bo")], [stands, stands]);
    await purge(w, document);
    await w.pass(SECOND);
    // Bo knew the act by that paper alone; ann sees the other one, which isn't every owner's.
    assert.deepEqual(await over("bo"), [["breach", "undetermined"], null]);
    assert.ok((await over("ann"))?.every((one) => one?.[1] !== "stands"));
    // A paper that every owner sees attests it again.
    const { document: open } = await bring(w, `The register: it was signed on ${ON}.`);
    const passage = { document: open, extent: paragraph(0) };
    const read = { passage, kind: "meeting", value: day(ON), method: "read" };
    const { id: datedFact } = await w.done("ann", askForDate, read as never);
    await w.done("ann", attest, { event: act, attestation: { datedFact, passage } } as never);
    await w.pass(SECOND);
    for (const who of ["ann", "bo"] as const)
      assert.ok(
        (await over(who))?.some((one) => one?.[0] === "act" && one[1] === "stands"),
        who,
      );
  },
});
