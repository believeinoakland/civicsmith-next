import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { casesObject } from "@civicsmith/workers-test/cases";
import { answerWait, remindMeOfWait, setQuestionAside, setWait, type WaitShown, waitsOf } from "../../contract.ts";
import { asked, divided } from "./support.ts";
import { id, QUIET, TIPS, value, type World, world } from "./world.ts";

// The world begins on 22 December 2026, at half past five in the morning in the team's own zone.
const LOOK = { note: null, then: null };
const waitOn = async (w: World, question: string, by: string, more: object = {}) =>
  (await w.done("ann", setWait, { question, what: "The reply", from: "The port", by, project: null, ...more })).wait;
const only = async (w: World, who: string, question: string): Promise<WaitShown> => {
  const [wait] = value(waitsOf(w.inquiries, await w.as(who), id(question)));
  return wait ?? assert.fail("there is no wait");
};
/** What a caller is told of waits. */
const told = async (w: World, who: string) =>
  (await w.items(who)).map(({ summary, deadline, raised, subject }) => {
    assert.equal(subject.title, summary.values.what);
    return [summary.code, deadline, raised];
  });

export const Cases = casesObject({
  // canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  "a wait is due from the start of its day in the team's zone, tells whoever set it once for each day, and ends for good":
    async (state, env) => {
      const w = await world(state, env);
      const question = await asked(w, "ann");
      const { wait } = await waitOn(w, question, "2026-12-24");
      const answer = async (then: null | { until: string } | { over: true }, note: string | null = null) =>
        (await w.done("bo", answerWait, { question, wait, note, then })).wait;
      const stands = async () => [(await only(w, "cy", question)).state, (await told(w, "ann")).length];
      assert.deepEqual(await stands(), ["waiting", 0]);
      assert.deepEqual(((await answer(null, "Not yet")) as WaitShown).looked?.note, "Not yet");
      assert.deepEqual(await stands(), ["waiting", 0]);
      // The day begins at four in the morning by universal time.
      await w.pass(DAY + 18.5 * 60 * 60 * 1000 - 1);
      assert.deepEqual(await stands(), ["waiting", 0]);
      await w.pass(1);
      assert.deepEqual(await stands(), ["due", 1]);
      assert.deepEqual(await told(w, "ann"), [["due", { day: "2026-12-24" }, { at: "2026-12-24T04:00:00.000Z" }]]);
      assert.deepEqual(await told(w, "bo"), []);
      const [first] = await w.items("ann");
      await answer(null);
      assert.deepEqual(await stands(), ["looked", 0]);
      assert.equal((await answer({ until: "2026-12-26" })).by, "2026-12-26");
      assert.deepEqual(await stands(), ["waiting", 0]);
      await w.pass(2 * DAY);
      assert.deepEqual(await stands(), ["due", 1]);
      assert.notEqual((await w.items("ann"))[0]?.id, first?.id);
      // A new day may be the day it is: whoever set the wait is told of it, until somebody looks again.
      assert.equal((await answer({ until: "2026-12-26" }, "By tonight")).looked?.note, "By tonight");
      assert.deepEqual(await stands(), ["due", 1]);
      await answer(null);
      assert.deepEqual(await stands(), ["looked", 0]);
      await answer({ until: "2027-01-04" });
      assert.deepEqual(await stands(), ["waiting", 0]);
      const over = await answer({ over: true });
      assert.deepEqual([over.state, over.ended !== null], ["ended", true]);
      await w.pass(30 * DAY);
      assert.deepEqual(await stands(), ["ended", 0]);
      assert.equal(await w.refused("bo", answerWait, { question, wait, ...LOOK }), "wait_ended");
      assert.equal(await w.refused("bo", answerWait, { question, wait: "another", ...LOOK }), "wait_unknown");
    },

  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  "a wait names a project to those alone who may learn of it, and a reminder is one member's own, once for each day":
    async (state, env) => {
      const w = await world(state, env);
      const question = await asked(w, "ann");
      const { wait } = await waitOn(w, question, "2027-01-04", { project: QUIET });
      w.here.contributes.delete("cy");
      const remind = (who: string, on: string | null) => w.done(who, remindMeOfWait, { question, wait, on });
      await remind("cy", "2026-12-23");
      await remind("bo", "2026-12-23");
      await remind("bo", null);
      const seen = async (who: string) => {
        const { setIn, setBy, reminder } = await only(w, who, question);
        return [setIn, setBy, reminder];
      };
      assert.deepEqual(
        [await seen("cy"), await seen("bo")],
        [
          [null, "ann", "2026-12-23"],
          [QUIET, "ann", null],
        ],
      );
      assert.deepEqual(await told(w, "cy"), []);
      await w.pass(DAY);
      const one = (day: string) => ["reminder", { day: "2027-01-04" }, { at: `${day}T04:00:00.000Z` }];
      assert.deepEqual([await told(w, "cy"), await told(w, "ann")], [[one("2026-12-23")], []]);
      await remind("cy", "2026-12-25");
      assert.deepEqual(await told(w, "cy"), []);
      await w.pass(2 * DAY);
      assert.deepEqual(await told(w, "cy"), [one("2026-12-25")]);
      await w.done("ann", answerWait, { question, wait, note: null, then: { over: true } });
      assert.deepEqual([await told(w, "cy"), await seen("cy")], [[], [null, "ann", null]]);
      const on = "2027-01-01";
      assert.equal(await w.refused("cy", remindMeOfWait, { question, wait, on }), "wait_ended");
    },

  "a wait ends as its question is set aside or divided, and none begins on one divided": async (state, env) => {
    const w = await world(state, env);
    const [aside, parted] = [await asked(w, "ann"), await asked(w, "ann")];
    for (const question of [aside, parted]) await waitOn(w, question, "2026-12-22");
    assert.equal((await told(w, "ann")).length, 2);
    const { seen } = await w.read("ann", aside);
    await w.done("ann", setQuestionAside, { question: aside, seen, to: "deferred", reason: "Later" });
    await divided(w, "ann", parted);
    assert.deepEqual([(await only(w, "bo", aside)).state, (await only(w, "bo", parted)).state], ["ended", "ended"]);
    assert.deepEqual(await told(w, "ann"), []);
    const again = { question: parted, what: "The reply", from: null, by: "2026-12-23", project: null };
    assert.equal(await w.refused("ann", setWait, again), "question_divided");
    await w.done("ann", setWait, { ...again, question: aside });
  },

  "a wait is refused a day that is over or none, a project the member takes no part in, and a text too long, which it names":
    async (state, env) => {
      const w = await world(state, env);
      const question = await asked(w, "ann");
      const set = { question, what: "The reply", from: null, by: "2026-12-22", project: null };
      const codes = [
        await w.refused("bo", setWait, { ...set, by: "2026-12-21" }),
        await w.refused("bo", setWait, { ...set, by: "2027-02-30" }),
        await w.refused("cy", setWait, { ...set, project: TIPS }),
        await w.refused("cy", setWait, { ...set, project: QUIET }),
        await w.refused("bo", setWait, { ...set, what: " " }),
      ];
      assert.deepEqual(codes, [
        "day_malformed",
        "day_malformed",
        "not_a_participant",
        "project_absent",
        "text_malformed",
      ]);
      const long = await w.ask("bo", setWait, { ...set, from: "x".repeat(501) });
      assert.deepEqual(long.ok ? [] : long.facts?.map(({ code, value }) => code ?? value), ["awaited_from", 501, 500]);
      const { wait } = await waitOn(w, question, "2026-12-22");
      const past = { question, wait, note: null, then: { until: "2026-12-21" } };
      assert.equal(await w.refused("bo", answerWait, past), "day_malformed");
      assert.equal(await w.refused("bo", remindMeOfWait, { question, wait, on: "2026-12-21" }), "day_malformed");
    },
});
