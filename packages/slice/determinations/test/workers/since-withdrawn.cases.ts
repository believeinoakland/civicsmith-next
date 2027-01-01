// A determination or a comparison made once a member had withdrawn the event of the act, as recorded by mistake: only who sees
// that event by another paper can have made it, so to that member it names no act, nor whose place it took. And how the
// newest edition of a case has a finding that an outcome rests on.
import assert from "node:assert/strict";
import { askForDate, attest, bringEventBack, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { placed as published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import {
  DETERMINATIONS_PACKAGE,
  determinations,
  openComparisons,
  proposeComparison,
  reevaluate,
  stateCause,
} from "../../contract.ts";
import { begun, day, determined, finding, looked, says, seenBy } from "./support.ts";
import { world } from "./world.ts";

/** Has a paper that bo doesn't see hold the event of the act, and answers which. */
async function hiddenHolds(w: World, event: string): Promise<string> {
  const { document } = await bring(w, "The lease was signed on 3 June 2024.");
  await limit(w, document, [DUES]);
  const own = { document, extent: paragraph(0) };
  const read = { passage: own, kind: "meeting", value: day("2024-06-03"), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event, attestation: { datedFact, passage: own } } as never);
  return document;
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what was made of an act since a member withdrew its event names no act to them, and the one before it reads as it did":
    async (state, env) => {
      const w = world(state, env);
      const { act, its, of, office } = await begun(w);
      await hiddenHolds(w, act);
      const first = await determined(w, { ...of, norms: [its] });
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: act, reason: "It was never signed." });
      await w.pass(SECOND);
      const second = await determined(w, { ...of, norms: [its], inPlaceOf: first });
      const did = { piece: await passage(w, (await bring(w, "The minutes: the lease was signed.")).document) };
      const requires = await passage(w, its.document, 0);
      const row = { requires, did, reading: "diverges", note: null };
      const norms = [{ norm: its.norm, portion: null, rows: [row], found: [] }];
      const proposal = { project: TIPS, event: act, office, norms, unanswered: [] };
      await w.done("ann", proposeComparison, { request: null, proposal } as never);

      const told = async (who: Who, id: string) => {
        const one = await seenBy(w, id, who);
        return [one.act.event, one.act.withdrawn === true, one.supersedes?.determination ?? null, one.standing.is];
      };
      assert.deepEqual(
        [await told("ann", first), await told("ann", second)],
        [
          [act, false, null, "superseded"],
          [act, false, first, "live"],
        ],
      );
      assert.deepEqual(
        [await told("bo", first), await told("bo", second)],
        [
          [act, true, null, "live"],
          [null, false, null, "live"],
        ],
      );
      assert.equal((await seenBy(w, second, "bo")).withheld, true);
      const none = { project: null, office: null, norm: null, finding: null, outcome: null };
      const listed = async (who: Who, event: string | null) =>
        (await w.done(who, determinations, { ...none, event, superseded: false, after: null, limit: 10 })).items.map(
          (one) => [one.determination, one.act.event],
        );
      assert.deepEqual(
        [await listed("bo", act), await listed("bo", null)],
        [
          [[first, act]],
          [
            [second, null],
            [first, act],
          ],
        ],
      );
      assert.deepEqual(await listed("ann", act), [[second, act]]);
      const open = async (who: Who) =>
        (await w.done(who, openComparisons, { request: null, after: null, limit: 10 })).length;
      assert.deepEqual([await open("ann"), await open("bo")], [1, 0]);

      // He acts on neither, which tells him nothing of the later one.
      const { seen } = await seenBy(w, first, "bo");
      const reason = says("It is as we found it.");
      const again = { determination: first, seen, findings: null, reason };
      assert.equal(await w.refused("bo", reevaluate, again), "event_unknown");
      assert.equal(await w.refused("bo", stateCause, { determination: first, cause: null, reason }), "event_unknown");
      // The later one is to him as any whose event he never saw, which a member may look at again.
      assert.ok((await looked(w, second, null, "bo")).ok);
    },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a To-do to look again isn't left with a member who withdrew the act's event, whose look is refused": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await w.settle();
    const { act, its, of, edition } = await begun(w);
    const own = await hiddenHolds(w, act);
    const id = await determined(w, { ...of, norms: [its] }, "bo");
    await published(w, edition, { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." }, null);
    await w.settle();
    const items = async (who: Who) =>
      (await w.items(who, DETERMINATIONS_PACKAGE)).map(({ subject, addressed }) => [subject.id, addressed]);
    const toBo = [[id, [{ to: "member", member: "bo" }]]];
    assert.deepEqual([await items("ann"), await items("bo")], [toBo, toBo]);
    await w.pass(SECOND);
    await w.done("bo", withdrawEvent, { event: act, reason: "It was never signed." });
    const toOwners = [[id, [{ to: "owners", project: TIPS }]]];
    assert.deepEqual([await items("ann"), await items("bo")], [toOwners, []], own);
    await w.pass(SECOND);
    await w.done("bo", bringEventBack, { event: act });
    assert.deepEqual(await items("bo"), toBo);
  },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a newer edition is told by whether it has the finding as before, otherwise, or not at all": async (state, env) => {
    const w = world(state, env);
    const { of, its, found, edition } = await begun(w);
    const id = await determined(w, { ...of, norms: [its] });
    const stirred = async () => (await seenBy(w, id)).stirred;
    assert.deepEqual(await stirred(), []);
    await found.publish({ of: edition.case });
    assert.deepEqual(await stirred(), ["newer_edition_same"]);
    await found.publish({ of: edition.case }, "It was put to a vote after all");
    assert.deepEqual(await stirred(), ["newer_edition_otherwise"]);
    await (await finding(w, "Who signed the lease?")).publish({ of: edition.case });
    assert.deepEqual(await stirred(), ["newer_edition_without"]);
  },
});
