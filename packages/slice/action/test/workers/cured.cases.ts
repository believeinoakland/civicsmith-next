// Whether Civicsmith's statement that a rule was not followed may be put on an action once something put that right: only
// where that may be told outside too, and not while the event behind it is withdrawn.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { arrivedAt } from "@civicsmith/world/intake-capture";
import { timeOf } from "@civicsmith/world/substrate-time";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { canceled } from "@civicsmith/world-determinations/cases";
import { judgeStated } from "../../contract.ts";
import { open, statementOn, told } from "./opening.ts";
import { actionsOf, states, world } from "./world.ts";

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
    const given = { document, arrived: arrivedAt(w, document), giver: "no_one", reason: "It lay there." } as const;
    await w.done("ann", recordGiver, given);
    assert.deepEqual(await why(), []);

    const days = { from: "2026-08-04", to: null };
    const read = eventsConcerning(timeOf(w), await w.as("bo"), one.office as never, ["termination"], 100, days);
    const event = (read.ok ? read.value.events : []).at(-1)?.id ?? assert.fail("the paper tells of an event");
    await w.pass(SECOND);
    await w.done("bo", withdrawEvent, { event, reason: "It was entered by mistake." });
    assert.deepEqual(await why(), [["cure_withdrawn", [one.determination, one.norm]]]);
  },
});
