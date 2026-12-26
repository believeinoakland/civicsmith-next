import assert from "node:assert/strict";
import { openQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { drawOn, withdrawConclusion } from "@civicsmith/slice-project-stances";
import { deleteStep, endStep, setStepAside } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DAY, MINE, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { accepted, cited } from "@civicsmith/world/slice-inquiry";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import { bare, drawn, milestone, milestonesFor, planned } from "./support.ts";
import { comeBack, leave, world } from "./world.ts";

export const Cases = casesObject({
  // canon:twv1mv — Milestone
  // canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
  "a milestone is met once the project has concluded and the step has ended, and stuck by work set aside": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const { document } = await bring(w, "the till roll");
    await cited(w, question, { document, place: null });
    await accepted(w, question, "Nobody did.");
    const step = await planned(w, "Ask for the till rolls", { on: "team" }, true);
    const { milestone: key } = await milestone(w, [{ question }, { step }], "2027-01-04");
    const read = async (who = "bo") => {
      const [one] = await milestonesFor(w, who);
      assert.equal(one?.milestone, key);
      return [one?.stands, one?.looks, one?.waitsFor.map(({ stands }) => stands).join()];
    };
    assert.deepEqual(await read(), ["open", "ahead", "not_yet,not_yet"]);
    const { act } = await concludedFor(w, TIPS, question);
    await w.pass(6 * DAY);
    assert.deepEqual(await read(), ["open", "nearing", "done,not_yet"]);
    await w.done("ann", setStepAside, { step, reason: null });
    await w.pass(8 * DAY);
    assert.deepEqual(await read(), ["stuck", "overdue", "done,stuck"]);
    const off = await w.done("bo", C.takeOffMilestone, {
      project: TIPS,
      milestone: key,
      item: { step },
      reason: "The rolls are lost.",
      was: (await milestonesFor(w, "bo"))[0]?.act ?? "",
    });
    assert.equal(off.milestone?.stands, "met");
    assert.equal(off.milestone?.looks, null);
    assert.deepEqual(
      off.milestone?.takenOff.map(({ item, by, why }) => [item, by, why.words]),
      [[{ step }, "bo", "The rolls are lost."]],
    );
    await w.done("ann", withdrawConclusion, { project: TIPS, question, reason: "Not so.", was: act });
    assert.deepEqual(await read(), ["open", "overdue", "not_yet"]);
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  // canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
  "what is withheld from a member stays on a milestone they set anew, and reads undetermined however it stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [seen, other, hidden] = [
      await drawn(w, "Who took the tips?"),
      await drawn(w, "Who else?"),
      await drawn(w, "What do we know?", TIPS, MINE),
    ];
    const step = await planned(w, "Look at the ledger", { on: "questions", questions: [hidden] }, true);
    await w.done("ann", endStep, { step, note: null });
    const first = await milestone(w, [{ question: seen }, { question: hidden }, { step }]);
    const [forBo] = await milestonesFor(w, "bo");
    assert.deepEqual(forBo?.waitsFor, [{ question: seen, stands: "not_yet" }]);
    assert.deepEqual([forBo?.stands, forBo?.withheld, first.withheld], ["undetermined", true, false]);
    const anew = { project: TIPS, milestone: first.milestone, name: bare("Vote"), day: "2027-03-01" };
    const set = (waitsFor: readonly C.WaitsForAsked[], was: string, reason: string | null = "It moved.") =>
      w.ask("bo", C.setMilestone, { ...anew, waitsFor, reason, was });
    assert.deepEqual(await set([{ question: other }, { question: hidden }], first.act), {
      ok: false,
      code: "question_unknown",
      items: [hidden],
    });
    assert.deepEqual(await set([{ step }], first.act), { ok: false, code: "step_unknown", items: [step] });
    assert.deepEqual(await set([], first.act), { ok: false, code: "waits_for_nothing" });
    assert.deepEqual(await set([{ question: other }], first.act, null), { ok: false, code: "reason_missing" });
    // Its last thing that is shown is taken off only with the milestone, whatever else it waits for.
    const last = { project: TIPS, milestone: first.milestone, reason: "Enough.", was: first.act };
    assert.equal(await w.refused("bo", C.takeOffMilestone, { ...last, item: { question: seen } }), "waits_for_nothing");
    assert.equal(await w.refused("bo", C.takeOffMilestone, { ...last, item: { step } }), "thing_unknown");
    const done = await set([{ question: other }], first.act);
    assert.equal(done.ok && done.value.milestone.withheld, true);
    const [forAnn] = await milestonesFor(w, "ann");
    assert.deepEqual(
      forAnn?.waitsFor.map((one) => ("question" in one ? one.question : one.step)),
      [other, hidden, step],
    );
    assert.deepEqual(
      forAnn?.takenOff.map(({ item }) => item),
      [{ question: seen }],
    );
    // Whoever read it before is told that it moved, and which act stands.
    assert.deepEqual(await set([{ question: seen }], first.act), {
      ok: false,
      code: "moved",
      facts: [
        { name: "milestone", value: first.milestone },
        { name: "act", value: forAnn?.act },
      ],
    });
    // Taken off whole by somebody who sees less of it, all of it is.
    const whole = { ...last, item: null, was: forAnn?.act ?? "" };
    await w.done("bo", C.takeOffMilestone, whole);
    const [off] = await milestonesFor(w, "ann");
    assert.deepEqual([off?.stands, off?.waitsFor.length, off?.takenOff.length], ["taken_off", 0, 4]);
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  // canon:1zq178 — A retired object is not citable by any path
  "a question dismissed for the team by a member who can't know that the project draws on it is refused, not thrown":
    async (state, env) => {
      const w = world(state, env);
      const { question, seen } = await w.done("bo", openQuestion, {
        ...{ question: "Who took the tips?", project: null, about: [], requirement: null },
        ...{ acknowledged: [], drafted: null },
      });
      await w.done("ann", drawOn, { project: MINE, question });
      await w.done("bo", setQuestionAside, { question, seen, to: "dismissed", reason: "Not now." });
      const given = { project: MINE, milestone: null, name: bare("Vote"), day: "2027-02-01", reason: null, was: null };
      assert.deepEqual(await w.ask("ann", C.setMilestone, { ...given, waitsFor: [{ question }] }), {
        ok: false,
        code: "question_unknown",
        items: [question],
      });
    },

  // canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
  "a step deleted since is told of to whoever could see it where it was taken, and a milestone taken off comes last":
    async (state, env) => {
      const w = world(state, env);
      const question = await drawn(w, "Who took the tips?");
      const hidden = await drawn(w, "What do we know?", TIPS, MINE);
      const [team, own] = [
        await planned(w, "Ask for the rolls", { on: "team" }),
        await planned(w, "Look at the ledger", { on: "questions", questions: [hidden] }),
      ];
      const first = await milestone(w, [{ step: team }, { step: own }, { question }], "2027-02-01");
      const second = await milestone(w, [{ question }], "2027-01-10", "Hearing");
      await w.done("ann", deleteStep, { step: team, question: null });
      await w.done("ann", deleteStep, { step: own, question: hidden });
      const order = async (who: string) => (await milestonesFor(w, who)).map((one) => one.milestone);
      assert.deepEqual(await order("bo"), [second.milestone, first.milestone]);
      const forBo = (await milestonesFor(w, "bo"))[1];
      assert.deepEqual(forBo?.waitsFor[0], { step: team, stands: "stuck" });
      assert.deepEqual([forBo?.waitsFor.length, forBo?.stands, forBo?.withheld], [2, "stuck", true]);
      assert.equal((await milestonesFor(w, "ann"))[1]?.waitsFor.length, 3);
      // Its day is set anew though the step is gone, since the member gives back what they were shown.
      const kept = [{ step: team }, { question }];
      const day = { name: bare("Vote"), day: "2027-02-02", waitsFor: kept, reason: "Moved.", was: first.act };
      await w.done("bo", C.setMilestone, { project: TIPS, milestone: first.milestone, ...day });
      const off = { project: TIPS, milestone: second.milestone, item: null, reason: "No hearing.", was: second.act };
      assert.equal((await w.done("bo", C.takeOffMilestone, off)).milestone, null);
      assert.deepEqual(await order("bo"), [first.milestone, second.milestone]);
      const gone = (await milestonesFor(w, "bo"))[1];
      assert.deepEqual([gone?.stands, gone?.looks, gone?.waitsFor], ["taken_off", null, []]);
      assert.equal(gone?.takenOff[0]?.why.words, "No hearing.");
      // Nothing leads back from there.
      assert.equal(
        await w.refused("bo", C.setMilestone, {
          project: TIPS,
          milestone: second.milestone,
          ...day,
          waitsFor: [{ question }],
          was: gone?.act ?? "",
        }),
        "milestone_unknown",
      );
    },

  "a reminder is its member's alone, and ends once they left though they are back": async (state, env) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const { milestone: key } = await milestone(w, [{ question }]);
    const remind = (on: string | null, who: string = "bo") =>
      w.ask(who, C.remindMeOfMilestone, { project: TIPS, milestone: key, on });
    const said = async (who: Parameters<typeof milestonesFor>[1]) => (await milestonesFor(w, who))[0]?.remindMe;
    w.here.members.set("bo", { administers: false, contributes: false, active: true, cover: null });
    const set = await remind("2027-01-20");
    assert.equal(set.ok && set.value.milestone.remindMe, "2027-01-20");
    assert.deepEqual([await said("bo"), await said("ann"), await said(aiIn(TIPS, "bo"))], ["2027-01-20", null, null]);
    assert.deepEqual(await remind("2027-02-30"), {
      ok: false,
      code: "day_malformed",
      facts: [{ name: "field", code: "on" }],
    });
    assert.equal(((await remind("2027-01-20", "dee")) as { code?: string }).code, "not_a_participant");
    await remind(null);
    assert.equal(await said("bo"), null);
    await remind("2027-01-20");
    leave(w, TIPS, "bo");
    await w.pass(DAY);
    comeBack(w, TIPS, "bo");
    assert.equal(await said("bo"), null);
  },
});
