// A To-do to look at a determination again, and the page of one whose act was joined to another, for a member whose papers of
// the act are gone: as they would be if nobody held another paper of it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { askForDate, attest, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { placed as published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { DETERMINATIONS_PACKAGE, determinationJudged } from "../../contract.ts";
import { begun, day, determined, event, eventOn, finding, looked, seenBy } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

/** Has a paper that bo doesn't see attest the event too. */
async function hiddenHolds(w: World, event: string, on: string): Promise<void> {
  const { document } = await bring(w, `Ann's other project holds that it was done on ${on}.`, { limitedTo: [DUES] });
  const own = { document, extent: paragraph(0) };
  const read = { passage: own, kind: "meeting", value: day(on), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event, attestation: { datedFact, passage: own } } as never);
}
async function goes(w: World, document: string): Promise<void> {
  const ground = { ground: "unlawful_to_hold" } as const;
  await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." } as never);
  await w.settle();
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a To-do to look again stands for who isn't told that another was made since, until somebody looks": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, of, edition } = await begun(w);
    const { document } = await bring(w, "The award was made on 5 June 2024.");
    const { id: act } = await eventOn(w, document, "2024-06-05");
    await hiddenHolds(w, act, "2024-06-05");
    const first = await determined(w, { ...of, event: act, norms: [its] });
    await w.pass(SECOND);
    await goes(w, document);
    const items = async (who: Who) =>
      (await w.items(who, DETERMINATIONS_PACKAGE)).filter(({ subject }) => subject.id === first).length;
    await published(w, edition, { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." }, null);
    await w.settle();
    assert.deepEqual([await items("ann"), await items("bo")], [1, 1]);
    // `supersede` and `reevaluate` refuse a finding whose edition is withdrawn, and none at all, so each rests on another.
    const other = await finding(w, "Who signed the lease?");
    const findings = [{ from: "published", ...(await other.publish()), finding: other.question } as const];
    await w.pass(SECOND);
    const second = await determined(w, { ...of, event: act, norms: [its], findings, inPlaceOf: first });
    await w.settle();
    assert.deepEqual([await items("ann"), await items("bo")], [0, 1]);
    const fell = async (who: Who) => (await seenBy(w, first, who)).fell.map(({ until }) => until === null);
    assert.deepEqual([await fell("ann"), await fell("bo")], [[false], [true]]);
    assert.equal((await seenBy(w, second, "bo")).act.event, null);
    assert.equal((await looked(w, first, findings, "bo")).ok, true);
    assert.equal(await items("bo"), 0);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an act whose papers are gone stays gone to who knew it, once it is joined to one that they see": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    const { document } = await bring(w, "The award was made on 5 June 2024.");
    const { id: act } = await eventOn(w, document, "2024-06-05");
    await hiddenHolds(w, act, "2024-06-05");
    const open = await event(w, day("2024-06-05"));
    const id = await determined(w, { ...of, event: act, norms: [its] });
    await w.pass(SECOND);
    await goes(w, document);
    const told = async () => {
      const { act: of, norms, withheld } = await seenBy(w, id, "bo");
      const judged = determinationJudged(determinationsOf(w), await w.as("bo"), id);
      return [of.event, norms.map(({ reads }) => reads), withheld, judged?.act.event, judged?.norms[0]?.reads];
    };
    const before = await told();
    assert.deepEqual(before, [null, [null], true, null, null]);
    await w.pass(SECOND);
    // Ann sees both events, as `mergeEvents` asks: the one by the hidden paper, the other by a member's word.
    await w.done("ann", mergeEvents, { keep: open, absorb: act, reason: "They are one signing." } as never);
    await w.pass(SECOND);
    assert.deepEqual(await told(), before);
  },
});
