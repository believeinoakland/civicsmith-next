import assert from "node:assert/strict";
import {
  changeSelection,
  keepReport,
  milestones,
  recordClaim,
  reports,
  selection,
  setMilestone,
} from "@civicsmith/slice-project-journal";
import { conclude, declareBar, setStance, stancesNow, standOn } from "@civicsmith/slice-project-stances";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, MINE, MINUTE, project, START, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { accepted, cited } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { stancesOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { bare, condition, drawn, evidence, FIRST, planned, stated } from "./support.ts";
import { stopAt, world } from "./world.ts";

/** Ann's project, which bo has joined; bo's own, with cy; and one of ann's that nobody else sees. */
const begun = (state: DurableObjectState, env: CasesEnv): World =>
  world(state, env, {
    projects: {
      [TIPS]: project(["ann"], ["bo"]),
      [DUES]: project(["bo"], ["cy"]),
      [MINE]: project(["ann"], [], { hidden: true, lastHidden: at(START), ownMatter: true }),
    },
  });
const page = (w: World, who: string, of: string) => w.done(who, C.readProject, { project: of });
const start = { project: DUES, from: TIPS, reason: "To ask it of the dues." };
const lastOn = (w: World, of: string, question: string) =>
  String(stancesNow(stancesOf(w), of as never, [question as never])[0]?.act);

/** Thinking in all three packages, some of it on what ann alone sees. */
async function thinking(w: World) {
  const board = await entity(w, "body", "The harbor board");
  const open = await drawn(w, "Who took the tips?");
  const hidden = await drawn(w, "What did our source say?", MINE);
  const later = await drawn(w, "Who took the dues?");
  const waits = { project: TIPS, question: later, to: "deferred", reason: "Ann's own reason." } as const;
  await w.done("ann", setStance, { ...waits, was: lastOn(w, TIPS, later) });
  const paper = String((await bring(w, "The roll of the tips.")).document);
  const secret = String((await bring(w, "Told in confidence.", { limitedTo: [MINE] })).document);
  await cited(w, open, { document: paper as never, place: null });
  await accepted(w, open, "The clerk took them.");
  const on = { project: TIPS, question: open };
  await w.done("ann", standOn, { ...on, version: "first", reason: "Ann's own reason.", was: lastOn(w, TIPS, open) });
  const said = {
    falsifier: { none: true },
    falsifierDrafted: null,
    againstOffice: { against: false } as const,
    comment: null,
    limited: false,
    seen: null,
  } as const;
  await w.done("ann", conclude, { ...on, version: "first", ...said, was: lastOn(w, TIPS, open) });
  await stated(w, "Whether the tips were shared.", {
    statement: { words: "Whether the tips were shared.", drafted: null },
    scope: { about: [board], from: "2026-01-01", to: null },
  });
  const needs = [evidence(open), evidence(hidden)];
  await w.done("ann", C.setCondition, condition(needs, { reason: "Ann's own reason." }));
  const bar = { capture: "B", connection: "C" } as never;
  await w.done("ann", declareBar, { project: TIPS, bar, reason: "Ann's own reason.", was: null });
  const add = [{ record: paper }, { record: secret }];
  await w.done("ann", changeSelection, { project: TIPS, add, remove: [], why: "Ann's own reason." });
  const step = await planned(w, "Ask the clerk.", { on: "questions", questions: [open] });
  const waitsFor = [{ question: open }, { step }, { question: hidden }];
  const dated = { project: TIPS, milestone: null, name: bare("Before the vote"), day: "2027-02-01" };
  await w.done("ann", setMilestone, { ...dated, waitsFor, reason: null, was: null });
  // Nothing is left of this one, whose question was set aside.
  const alone = { ...dated, name: bare("Before the dues"), waitsFor: [{ question: later }] };
  await w.done("ann", setMilestone, { ...alone, reason: null, was: null });
  const report = { project: TIPS, question: null, text: bare("Ann's own report."), rests: [], corrects: null };
  await w.done("ann", keepReport, report);
  const claim = { project: TIPS, text: bare("Ann's own claim."), from: null, body: null, acknowledged: [] };
  await w.done("ann", recordClaim, claim);
  await w.done("ann", C.closeProject, { project: TIPS, as: "resolved", why: "Ann's own reason.", supersededBy: null });
  return { board, open, paper, step };
}

export const Cases = casesObject({
  // canon:5th8tp — Fork a project
  // canon:8q1yq0 — A fork does not disclose the original
  // canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
  "a project closed with thinking in all three packages is begun from anew, as far as whoever begins it sees": async (
    state,
    env,
  ) => {
    const w = begun(state, env);
    const { board, open, paper, step } = await thinking(w);
    const before = await page(w, "ann", TIPS);
    assert.equal(await w.refused("cy", C.startFrom, start), "not_an_owner");
    assert.equal(await w.refused("bo", C.startFrom, { ...start, from: MINE }), "thing_unknown");
    assert.equal(await w.refused("bo", C.startFrom, { ...start, from: DUES }), "arguments_malformed");
    assert.equal(await w.refused("bo", C.startFrom, { ...start, project: TIPS, from: DUES }), "not_an_owner");
    await w.pass(MINUTE);
    const told = { brought: true, withheld: true, noRoom: false, stayed: ["milestone"] };
    assert.deepEqual(await w.done("bo", C.startFrom, start), told);

    const shown = await page(w, "bo", DUES);
    const { objective, condition: held, bar, begunFrom, questions, withheld, stage } = shown;
    assert.deepEqual(
      [objective?.statement.words, objective?.scope, objective?.why, objective?.by],
      ["Whether the tips were shared.", { about: [board], from: "2026-01-01", to: null }, null, "bo"],
    );
    assert.deepEqual(
      held?.needs.map((need) => need.needs === "evidence" && need.question),
      [open],
    );
    assert.deepEqual([held?.withheld, held?.why.words, bar?.why.words], [false, start.reason, start.reason]);
    assert.deepEqual(questions, { open: 1, concluded: 0, deferred: 0, dismissed: 0, left: 0 });
    assert.deepEqual([begunFrom, withheld, stage.stage], [TIPS, false, "investigating"]);
    assert.equal(stancesNow(stancesOf(w), DUES, [open as never])[0]?.stands?.version, "first");
    const chosen = await w.done("bo", selection, { project: DUES, ...FIRST });
    assert.deepEqual(
      chosen.items.map(({ selected }) => selected),
      [{ record: paper }],
    );
    const dated = await w.done("bo", milestones, { project: DUES, ...FIRST });
    assert.deepEqual(
      dated.items.map(({ name, waitsFor }) => [name.words, waitsFor.length]),
      [["Before the vote", 2]],
    );
    assert.ok(JSON.stringify(dated).includes(step));
    assert.deepEqual((await w.done("bo", reports, { project: DUES, question: null, ...FIRST })).items, []);
    // Nobody's reason or report comes along, and whoever isn't in the first is told nothing of it.
    const words = await w.done("cy", C.wordsKept, { project: DUES, ...FIRST });
    assert.ok(!JSON.stringify(words).includes("Ann's own"));
    assert.equal((await page(w, "cy", DUES)).begunFrom, null);
    assert.deepEqual(await page(w, "ann", TIPS), {
      ...before,
      progress: { ...before.progress, at: at(w.clock.now()) },
    });
    assert.equal(await w.refused("bo", C.startFrom, start), "not_empty");
  },

  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a start cut off goes on where it stopped, and writes over nothing that members wrote meanwhile": async (
    state,
    env,
  ) => {
    const w = begun(state, env);
    w.here.projects.get(MINE)?.joined.add("bo");
    await thinking(w);
    stopAt(w, 2);
    await assert.rejects(w.ask("bo", C.startFrom, start));
    const half = await page(w, "bo", DUES);
    assert.deepEqual([half.objective, half.questions.open, half.begunFrom], [null, 2, TIPS]);
    assert.equal(await w.refused("bo", C.startFrom, { ...start, from: MINE }), "not_empty");
    await stated(w, "Whether the dues were raised.", { project: DUES }, "cy");
    assert.deepEqual(await w.done("bo", C.startFrom, start), {
      ...{ brought: true, withheld: false, noRoom: true },
      stayed: ["milestone"],
    });
    const { objective, condition: held, questions } = await page(w, "bo", DUES);
    assert.deepEqual([objective?.by, held?.needs.length, questions.open], ["cy", 2, 2]);
    assert.equal((await w.done("bo", milestones, { project: DUES, ...FIRST })).items.length, 1);
    assert.equal(await w.refused("bo", C.startFrom, start), "not_empty");
  },

  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "of one start asked for twice at once, one brings it all and the other is refused": async (state, env) => {
    const w = begun(state, env);
    await thinking(w);
    const [one, other] = await Promise.all([w.ask("bo", C.startFrom, start), w.ask("bo", C.startFrom, start)]);
    const [done, refused] = one?.ok ? [one, other] : [other, one];
    const told = { brought: true, withheld: true, noRoom: false, stayed: ["milestone"] };
    assert.deepEqual([done?.ok && done.value, refused?.ok === false && refused.code], [told, "not_empty"]);
  },
});
