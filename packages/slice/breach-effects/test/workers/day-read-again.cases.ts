// The day of the office's own document, by which an act was undone, where a member read it from the wrong line first.
import assert from "node:assert/strict";
import { addParticipant, askForDate, attest, holdEventFound, markDatedFactsStale } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { judged } from "@civicsmith/world-determinations/cases";
import { cureOf, endCure, linkCure, undoingOf } from "../../contract.ts";
import { begun, day, says } from "./support.ts";
import { breachEffectsOf, world } from "./world.ts";

const ON = "2026-08-04";
/** A letter of the office's that undid an act, whose day was first read from the line that says so, and whose second line
 *  alone gives it. */
async function letterOf(w: World, office: string, says: string) {
  const { document } = await bring(w, `${says}\n\n4 August 2026`);
  const date = (line: number) => ({
    ...{ passage: { document, extent: paragraph(line) }, kind: "issued", value: day(ON), method: "read" },
  });
  const held = await w.done("ann", holdEventFound, {
    ...{ kind: "termination", status: "scheduled", passage: date(0).passage, directness: "direct" },
    ...{ date: date(0), where: null, concerns: [], within: null },
  } as never);
  const attestation = held.attestations[0]?.id ?? assert.fail("the event rests on nothing");
  await w.done("ann", addParticipant, { event: held.id, entity: office, role: "author", attestation, vote: null });
  /** Has the member read the day once more, from the line that gives it. */
  const readAgain = async () => {
    daysReadOf(w).gives = () => true;
    return w.done("ann", askForDate, date(1) as never);
  };
  const [first] = held.attestations.flatMap(({ by }) => ("datedFact" in by ? [by.datedFact] : []));
  return { document, event: held.id, piece: await passage(w, document, 0), readAgain, first: first ?? assert.fail() };
}
/** A breach, and linking what the letter says as what put it right. */
async function undone(w: World, canceling = "The contract is canceled.") {
  const { of, its, office } = await begun(w);
  const breach = await judged(w, of, "noncompliant");
  const letter = await letterOf(w, office, canceling);
  const link = async () =>
    (
      await w.done("ann", linkCure, {
        ...{ breach, norm: its.norm, portion: null, cure: { undone: letter.piece }, why: null },
      })
    ).cure.cure;
  return { letter, link };
}

export const Cases = casesObject({
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "of two readings of the same day the one whose line gives it is taken, though the other was made first": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { letter, link } = await undone(w);
    const line = (cure: Parameters<typeof undoingOf>[1]) => undoingOf(breachEffectsOf(w), cure)?.dated.extent;
    const before = await link();
    assert.deepEqual(line(before), paragraph(0));
    await letter.readAgain();
    await w.done("ann", endCure, { cure: before, why: says("Its day was read from the wrong line.") });
    const since = await link();
    assert.deepEqual([line(since), undoingOf(breachEffectsOf(w), since)?.on], [paragraph(1), ON]);
  },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a cure linked before gives the day by the line that was read since, whether or not the first still serves": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { letter, link } = await undone(w);
    const cure = await link();
    const onOf = () => {
      const read = cureOf(breachEffectsOf(w), w.whole(), cure);
      return read.ok && "undone" in read.value.by ? read.value.by.on : assert.fail("no act undone");
    };
    const fact = await letter.readAgain();
    const attestation = { datedFact: fact.id, passage: fact.passage };
    await w.done("ann", attest, { event: letter.event, attestation } as never);
    const line = () => undoingOf(breachEffectsOf(w), cure)?.dated.extent;
    assert.deepEqual([onOf(), line()], [ON, paragraph(1)]);
    await w.done("ann", markDatedFactsStale, { document: letter.document, facts: [letter.first] });
    assert.deepEqual([onOf(), line()], [ON, paragraph(1)]);
  },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "of two lines that give the day the one that gives no other day is taken, though the other was read first": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    daysReadOf(w).gives = () => true;
    const { letter, link } = await undone(w, "On 4 August 2026 the contract of 3 March 2026 is canceled.");
    await letter.readAgain();
    assert.deepEqual(undoingOf(breachEffectsOf(w), await link())?.dated.extent, paragraph(1));
  },
});
