// Why a case leaves out an act that the office itself undid: the one cause to see to first, on whose page, and to whom it
// is told.
import assert from "node:assert/strict";
import { endCure, linkCure } from "@civicsmith/slice-breach-effects";
import { addParticipant, askForDate, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome, outcomesCarried, withdrawCarried } from "../../contract.ts";
import { caseOf } from "./given.ts";
import { breach, carrying, day, says } from "./support.ts";
import { world } from "./world.ts";

type Its = Awaited<ReturnType<typeof breach>>;
/** Links the first paragraph of a letter as what put the breach right, and carries that to the case. */
async function carriedBy(w: World, its: Its, letter: string) {
  const undone = await passage(w, letter, 0);
  const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null };
  const { cure } = (await w.done("ann", linkCure, linking)).cure;
  const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
  return { cure, carried };
}
/** What a member reads of the outcomes that wait, before any case is made: whether each holds, and why none could state
 *  it. */
const waiting = async (w: World, its: Its, who: "ann" | "bo" = "ann") =>
  (await w.done(who, outcomesCarried, { case: its.case })).carried.map(({ determination, holds, out }) => ({
    ...{ determination, holds, out },
  }));

export const Cases = casesObject({
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  "a day read from a line that doesn't give it is told as the cause, and read from the line that does it is stated":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { document } = await bring(w, "The contract is canceled, and nothing is paid by it.\n\n4 August 2024");
      const date = (line: number) => ({
        ...{ passage: { document, extent: paragraph(line) }, kind: "issued", value: day("2024-08-04") },
        method: "read",
      });
      const held = await w.done("ann", holdEventFound, {
        ...{ kind: "termination", status: "scheduled", passage: date(0).passage, directness: "direct" },
        ...{ date: date(0), where: null, concerns: [], within: null },
      } as never);
      const attestation = held.attestations[0]?.id ?? assert.fail("the event rests on nothing");
      const role = { role: "author", attestation, vote: null };
      await w.done("ann", addParticipant, { event: held.id, entity: its.office, ...role });

      const first = await carriedBy(w, its, document);
      const given = caseOf(w, its.found);
      const out = { why: "day_not_in_line", paper: document, cannotGo: null };
      const before = await given.read();
      assert.deepEqual([before?.outcomes, before?.unbroken], [[], [first.carried]]);
      assert.deepEqual(before?.whyOut, [{ carried: first.carried, determination: its.id, ...out }]);
      // It holds, and the record alone tells that no case could state it.
      assert.deepEqual(await waiting(w, its), [{ determination: its.id, holds: true, out }]);

      daysReadOf(w).gives = () => true;
      await w.done("ann", askForDate, date(1) as never);
      await w.done("ann", withdrawCarried, { carried: first.carried });
      await w.done("ann", endCure, { cure: first.cure, why: says("Its day was read from the wrong line.") });
      const since = await carriedBy(w, its, document);
      const after = await given.read();
      assert.deepEqual([after?.carried, after?.whyOut], [[since.carried], []]);
      assert.deepEqual(await waiting(w, its), [{ determination: its.id, holds: true, out: null }]);
    },

  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  "what this case alone lacks is told by its cause: the rule, the document, or what its copy gives": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { document } = await canceled(w, { on: "2024-08-04", by: its.office });
    const { cure, carried } = await carriedBy(w, its, document);
    const given = caseOf(w, its.found);
    const told = async () => {
      const read = await given.read();
      return read?.whyOut.map(({ why, paper, cannotGo }) => [why, paper, cannotGo]);
    };
    assert.deepEqual(await told(), []);
    given.kept.add(document);
    assert.deepEqual(await told(), [["cannot_go", document, "limited_to_projects"]]);
    given.kept.clear();
    given.covers.set(document, "2024-08-04");
    assert.deepEqual(await told(), [["day_not_in_copy", document, null]]);
    given.covers.clear();
    given.chosen.rules = [];
    assert.deepEqual(await told(), [["rule_not_chosen", null, null]]);
    given.chosen.rules = null;
    // Nothing of that is told before a case is made.
    assert.deepEqual(await waiting(w, its), [{ determination: its.id, holds: true, out: null }]);

    await w.done("ann", endCure, { cure, why: says("The cancellation was taken back.") });
    const read = await given.read();
    assert.deepEqual(read?.ended, [carried]);
    const out = { why: "cure_ended", paper: null, cannotGo: null };
    assert.deepEqual(read?.whyOut, [{ carried, determination: its.id, ...out }]);
    assert.deepEqual(await waiting(w, its), [{ determination: its.id, holds: false, out }]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who may not see the document is told neither the outcome nor that anything holds it back": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { document } = await canceled(w, { on: "2024-08-04", by: its.office });
    const { carried } = await carriedBy(w, its, document);
    const given = caseOf(w, its.found);
    await limit(w, document, [DUES]);
    given.kept.add(document);
    const bo = await given.read("bo");
    assert.deepEqual([bo?.unbroken, bo?.whyOut, bo?.unseen], [[], [], false]);
    assert.equal(JSON.stringify(bo).includes(document), false);
    assert.deepEqual(await waiting(w, its, "bo"), []);
    const ann = await given.read("ann");
    assert.deepEqual(ann?.whyOut, [
      {
        ...{ carried, determination: its.id, why: "cannot_go", paper: document },
        cannotGo: "limited_to_projects",
      },
    ]);
  },
});
