// What a later act cured: what may be linked as a cure, whether it stands, to whom it shows, and what it restores.
import assert from "node:assert/strict";
import { DETERMINATIONS_PACKAGE } from "@civicsmith/slice-determinations";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { adopts, judged, officeOf, ruleOf } from "@civicsmith/world-determinations/cases";
import { breachEnded, endCure, linkCure, recordConsequence } from "../../contract.ts";
import { begun, day, event, partOf, placed, says, seenBy } from "./support.ts";
import { breachEffectsOf, world } from "./world.ts";

/** A breach, and what a later act of the same office is determined by. */
async function broken(w: World) {
  const all = await begun(w);
  const id = await judged(w, all.of, "noncompliant");
  const later = await event(w, day("2026-09-10"));
  const complies = { ...all.of, event: later };
  return { ...all, id, later, complies };
}
const linking = (its: { readonly norm: string }, breach: string, by: string) =>
  ({ breach, norm: its.norm, portion: null, by, why: says("The vote was held.") }) as const;
const restoredBy = async (w: World, id: string, who: Who = "ann") =>
  breachEnded(breachEffectsOf(w), await w.as(who), id as never)?.restored.map(({ by }) => by);
const cures = async (w: World, id: string, who: Who = "ann") =>
  (await seenBy(w, id, who)).curedBy.map(({ cure, stands }) => [cure, stands]);

export const Cases = casesObject({
  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a cure is a later act of the same office that complied with the norm, and no other": async (state, env) => {
    const w = world(state, env);
    const { id, its, of, office, complies, act } = await broken(w);
    const why = async (by: string, breach = id, norm: { readonly norm: string } = its) => {
      const answer = await w.ask("ann", linkCure, linking(norm, breach, by));
      return answer.ok ? "linked" : [answer.code, answer.facts?.map((one) => ("code" in one ? one.code : null))];
    };
    // The later act complied with one rule, which cures no breach of another.
    const other = await ruleOf(w, "replies", office);
    const brokeOther = await judged(w, { ...of, rule: other }, "noncompliant");
    const elsewhere = await judged(w, complies, "compliant");
    const board = await officeOf(w);
    await adopts(w, its, board);
    const theirs = await event(w, day("2026-09-11"));
    const another = await judged(w, { ...complies, event: theirs, office: board }, "compliant");
    const early = await judged(w, { ...complies, event: await event(w, day("2026-05-01")) }, "compliant");
    const vague = await event(w, { value: "2026", precision: "edtf", zone: "America/Halifax" });
    const untold = await judged(w, { ...complies, event: vague }, "compliant");
    assert.deepEqual(
      [await why(elsewhere, brokeOther, other), await why(another), await why(early), await why(untold)],
      ["not_compliant", "another_office", "not_after", "order_untold"].map((one) => ["not_a_cure", [one]]),
    );
    assert.deepEqual(await why("DETR-nothing"), ["determination_unknown", undefined]);
    assert.deepEqual(await why(elsewhere, early), ["not_a_breach", undefined]);
    // A member who knows the order states it, where the dates leave it open.
    const attestation = { testimony: { basis: "I was at both.", date: null } };
    await w.done("ann", relateEvents, { from: act, to: vague, kind: "precedes", attestation });
    assert.deepEqual(await restoredBy(w, id), [null]);
    assert.equal(await why(untold), "linked");
    assert.deepEqual(await restoredBy(w, id), ["cure"]);
    assert.deepEqual(await why(untold), ["cure_stands", undefined]);
    const { cures: by } = await seenBy(w, untold);
    assert.deepEqual(
      by.map((one) => [one.breach, one.norm, one.by, one.why?.words, one.linkedBy, one.withheld]),
      [[id, its.norm, untold, "The vote was held.", "ann", false]],
    );
    assert.equal((await seenBy(w, id)).act.office, office);
    assert.equal(of.office, office);
  },

  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  // canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
  "a cure goes on with its breach, stands only while its act is found compliant, and ends for good": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { id, its, of, office, complies, later, withdraw } = await broken(w);
    const first = await judged(w, complies, "compliant");
    const { cure } = await w.done("ann", linkCure, linking(its, id, first));
    assert.deepEqual([cure.breach, cure.by, cure.stands], [id, first, true]);
    const moved = () => w.keeps(DETERMINATIONS_PACKAGE, "cure_moved").length > 0;

    // Another determination of the later act, which finds no compliance, takes the cure down.
    assert.equal(moved(), false);
    const second = await judged(w, { ...complies, inPlaceOf: first }, "noncompliant");
    assert.equal(moved(), true);
    assert.deepEqual([await cures(w, id), await restoredBy(w, id)], [[[cure.cure, false]], [null]]);
    const third = await judged(w, { ...complies, inPlaceOf: second }, "compliant");
    assert.deepEqual([await cures(w, id), await restoredBy(w, id)], [[[cure.cure, true]], ["cure"]]);
    assert.deepEqual(
      (await seenBy(w, third)).cures.map((one) => one.cure),
      [cure.cure],
    );

    // The breach goes on to the last determination that finds it, and its cure with it.
    const kept = await judged(w, { ...of, inPlaceOf: id }, "compliant");
    assert.deepEqual([await cures(w, id), await cures(w, kept)], [[[cure.cure, true]], []]);
    const again = await judged(w, { ...of, inPlaceOf: kept }, "noncompliant");
    assert.deepEqual([await cures(w, id), await cures(w, again)], [[], [[cure.cure, true]]]);

    // Once the dates say that it came first, it stands no more.
    await placed(w, later, day("2026-05-01"));
    assert.deepEqual(await cures(w, again), [[cure.cure, false]]);
    await placed(w, later, day("2026-09-10"));
    assert.deepEqual(await cures(w, again), [[cure.cure, true]]);
    assert.equal(await w.refused("dee", endCure, { cure: cure.cure, why: says("No.") }), "cure_unknown");
    const ending = { cure: cure.cure, why: says("It was another lease.") };
    const { cure: over } = await w.done("bo", endCure, ending);
    assert.deepEqual([over.ended?.by, over.ended?.why.words, over.stands], ["bo", "It was another lease.", false]);
    assert.equal(await w.refused("ann", endCure, ending), "cure_unknown");

    // Nothing is said of a breach while it isn't known whether the rule bound the office.
    await withdraw();
    const states = partOf(its);
    const recording = { determination: again, states };
    assert.equal(await w.refused("ann", recordConsequence, recording), "not_a_breach");
    await adopts(w, its, office);
    assert.equal(await w.refused("ann", recordConsequence, recording), "accepted");
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a cure by a determination the caller can't see is as none to them": async (state, env) => {
    const w = world(state, env);
    const { id, its, complies } = await broken(w);
    const hidden = await judged(w, { ...complies, project: MINE }, "compliant");
    const own = await judged(w, complies, "compliant");
    assert.equal(await w.refused("bo", linkCure, linking(its, id, hidden)), "determination_unknown");
    const { cure } = await w.done("ann", linkCure, linking(its, id, hidden));
    assert.deepEqual([await cures(w, id), await cures(w, id, "bo")], [[[cure.cure, true]], []]);
    assert.deepEqual([(await seenBy(w, id, "bo")).withheld, await restoredBy(w, id, "bo")], [false, [null]]);
    assert.equal(await w.refused("bo", endCure, { cure: cure.cure, why: says("No.") }), "cure_unknown");
    // To bo the breach has none yet, so his own is taken.
    assert.equal(await w.refused("ann", linkCure, linking(its, id, own)), "cure_stands");
    await w.done("bo", linkCure, linking(its, id, own));
    assert.deepEqual([(await cures(w, id)).length, (await cures(w, id, "bo")).length], [2, 1]);
    assert.ok(TIPS !== MINE);
  },
});
