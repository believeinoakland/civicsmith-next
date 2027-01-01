// Whether Civicsmith's statement that a rule was not followed may be put on an action once something put that right: only
// where that may be told outside too, and not while the event behind it is withdrawn.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value, type World } from "@civicsmith/world";
import { arrivedAt, limit } from "@civicsmith/world/intake-capture";
import { timeOf } from "@civicsmith/world/substrate-time";
import { followedLater, type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { canceled } from "@civicsmith/world-determinations/cases";
import { curesOutside, isCuredApart, judgeStated } from "../../contract.ts";
import { open, rested, statementOn, told } from "./opening.ts";
import { actionsOf, states, world } from "./world.ts";

const nobodyGave = async (w: World, document: string) => {
  await rested();
  const arrived = arrivedAt(w, document);
  await w.done("ann", recordGiver, { document, arrived, giver: "no_one", reason: "It lay there." });
};
const ofBreach = ({ determination, norm }: OneOfEach) => ({ determination, norm: norm as never, portion: null });

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a statement of a breach goes on an action only with what put it right, and the refusal says why it doesn't": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const of = statementOn(one);
    await open(w, one, of);
    const asked = states(one.office, { states: [of] });
    const why = async () =>
      value(judgeStated(actionsOf(w), await w.as("bo"), asked)).refusedFor.map((refused) => told(refused));
    assert.deepEqual(await why(), []);
    const { document, piece } = await canceled(w, { on: "2026-08-04", by: one.office });
    const breach = { breach: one.determination, norm: one.norm, portion: null };
    await w.done("ann", linkCure, { ...breach, cure: { undone: piece }, why: null });
    assert.deepEqual(await why(), [["not_publishable", [one.determination, one.norm, document]]]);
    await nobodyGave(w, document);
    assert.deepEqual(await why(), []);

    const days = { from: "2026-08-04", to: null };
    const read = eventsConcerning(timeOf(w), await w.as("bo"), one.office as never, ["termination"], 100, days);
    const event = (read.ok ? read.value.events : []).at(-1)?.id ?? assert.fail("the paper tells of an event");
    await w.pass(SECOND);
    await w.done("bo", withdrawEvent, { event, reason: "It was entered by mistake." });
    assert.deepEqual(await why(), [["cure_withdrawn", [one.determination, one.norm]]]);
  },

  // canon:c3fsvd — Cure
  "beside a breach that a later act put right goes Civicsmith's statement of that act, once its papers may stand outside":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const ann = await w.as("ann");
      assert.deepEqual(curesOutside(actionsOf(w), ann, ofBreach(one)), { cures: [] });
      const later = await followedLater(w, one);
      const kept = curesOutside(actionsOf(w), ann, ofBreach(one));
      assert.ok("none" in kept && kept.none === "not_publishable" && kept.inTheWay.length > 0, JSON.stringify(kept));
      for (const document of kept.inTheWay) await nobodyGave(w, document);
      const beside = curesOutside(actionsOf(w), ann, ofBreach(one));
      assert.ok("cures" in beside && beside.cures.length === 1, JSON.stringify(beside));
      const [cure] = beside.cures;
      assert.ok(cure !== undefined && "followed" in cure);
      assert.deepEqual([cure.followed.determination, cure.followed.worked.states.is], [later, "followed"]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a cure by a paper that not everyone in the project sees goes beside no breach, and is told to whoever sees it alone":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const { document, piece } = await canceled(w, { on: "2026-08-04", by: one.office });
      await nobodyGave(w, document);
      await limit(w, document, [DUES]);
      const breach = { breach: one.determination, norm: one.norm, portion: null };
      await w.done("ann", linkCure, { ...breach, cure: { undone: piece }, why: null });
      const told = [];
      for (const who of ["ann", "bo"] as const) {
        const ctx = await w.as(who);
        told.push([curesOutside(actionsOf(w), ctx, ofBreach(one)), isCuredApart(actionsOf(w), ctx, ofBreach(one))]);
      }
      assert.deepEqual(told, [
        [{ cures: [] }, true],
        [{ cures: [] }, false],
      ]);
    },
});
