import assert from "node:assert/strict";
import { keepReport, setMilestone } from "@civicsmith/slice-project-journal";
import { conclude, stances } from "@civicsmith/slice-project-stances";
import { endStep, tieProduct } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, MINUTE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { bare, condition, drawn, evidence, FIRST, planned, stated } from "./support.ts";
import { world } from "./world.ts";

const draft = (w: World, who: Who = "ann", question: string | null = null) =>
  w.done(who, C.draftReport, { project: TIPS, question, ...FIRST });
const says = ({ lines }: { readonly lines: { readonly items: readonly C.ReportLine[] } }) =>
  lines.items.map(({ says, about, by }) => [says, about, by]);

export const Cases = casesObject({
  // canon:cqyjbf — The system computes progress and the gaps, and drafts status reports and the case's account
  // canon:e2q1k0 — Status report
  // canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a draft says what was done, found, waits and is missing since the last report on the same": async (state, env) => {
    const w = world(state, env);
    await stated(w, "Whether the tips were shared.");
    const question = await drawn(w, "Who took the tips?");
    const step = await planned(w, "Ask the clerk.", { on: "questions", questions: [question] }, true);
    await planned(w, "Read the roll.", { on: "questions", questions: [question] }, true);
    const { document } = await bring(w, "The clerk's answer.");
    await w.done("bo", tieProduct, { step, product: { record: document } });
    await w.done("bo", endStep, { step, note: null });
    await cited(w, question, { document, place: null });
    await accepted(w, question, "The office took them.");
    await w.done("ann", C.setCondition, condition([evidence(question)]));
    const { milestone } = await w.done("ann", setMilestone, {
      ...{ project: TIPS, milestone: null, name: bare("Budget vote"), day: "2027-02-01", reason: null, was: null },
      waitsFor: [{ question }],
    });
    const first = await draft(w, "bo");
    assert.deepEqual([first.since, first.progress], [null, "not_met"]);
    const lines = says(first);
    const [begun] = first.lines.items.filter((line) => line.says === "step_under_way").map(({ about }) => about);
    assert.deepEqual(lines, [
      ["step_ended", step, "bo"],
      ["found", document, "bo"],
      ["leg_added", question, null],
      ["question_drawn_on", question, "ann"],
      ["step_under_way", begun, "ann"],
      ["milestone_open", milestone.milestone, null],
      ["gap", question, null],
    ]);
    const page = await w.done("ann", C.draftReport, { project: TIPS, question: null, after: null, limit: 3 });
    const rest = await w.done("ann", C.draftReport, {
      project: TIPS,
      question: null,
      after: page.lines.next,
      limit: 9,
    });
    assert.deepEqual([...page.lines.items, ...rest.lines.items], first.lines.items);

    await w.pass(MINUTE);
    const report = { project: TIPS, question: null, text: bare("The clerk answered."), rests: [], corrects: null };
    const kept = await w.done("ann", keepReport, report);
    await w.pass(MINUTE);
    const said = {
      falsifier: { none: true },
      falsifierDrafted: null,
      againstOffice: { against: false },
      comment: null,
      limited: false,
      seen: null,
    } as const;
    const { stance } = await w.done("ann", conclude, {
      ...{ project: TIPS, question, version: "first", ...said },
      was: await stanceAct(w, question),
    });
    assert.ok(stance.conclusion);
    const since = await draft(w);
    assert.equal(since.since, kept.report.at);
    assert.deepEqual(says(since), [
      ["concluded", question, "ann"],
      ["step_under_way", begun, "ann"],
      ["milestone_met", milestone.milestone, null],
      ["gap", question, null],
    ]);
    // A report on the project is none on the question.
    const onQuestion = await draft(w, "ann", question);
    assert.deepEqual([onQuestion.since, says(onQuestion).length], [null, 8]);

    const hidden = await drawn(w, "What do we know?", MINE);
    assert.equal(
      await w.refused("bo", C.draftReport, { project: TIPS, question: hidden, ...FIRST }),
      "question_unknown",
    );
    const apart = await opened(w, "Is it so?");
    assert.equal(await w.refused("bo", C.draftReport, { project: TIPS, question: apart, ...FIRST }), "not_drawn_on");
    const forBo = await draft(w, "bo");
    assert.deepEqual([says(forBo), forBo.lines.withheld], [says(since), true]);
    assert.deepEqual(says(await draft(w)).at(0), ["question_drawn_on", hidden, "ann"]);
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "one whom a published case let in is told of a milestone, and that nothing is withheld where nothing is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const { milestone } = await w.done("ann", setMilestone, {
      ...{ project: TIPS, milestone: null, name: bare("Budget vote"), day: "2027-02-01", reason: null, was: null },
      waitsFor: [{ question }],
    });
    aboveOf(w).opened.set(TIPS, "team");
    const { lines } = await draft(w, "dee");
    assert.deepEqual(says({ lines }), [
      ["question_drawn_on", question, "ann"],
      ["milestone_open", milestone.milestone, null],
    ]);
    assert.deepEqual([lines.withheld, lines.sourceWithheld], [false, false]);
  },
});
async function stanceAct(w: World, question: string) {
  const { items } = await w.done("ann", stances, { project: TIPS, states: null, ...FIRST });
  return items.find((one) => one.question === question)?.act ?? assert.fail("the project doesn't draw on it");
}
