// A project's stage, its closing and opening again, its bar, what goes on in it, and how ready its cases are.
import assert from "node:assert/strict";
import { deactivateProject, reactivateProject } from "@civicsmith/kernel-authority";
import { startDraft } from "@civicsmith/slice-case-drafts";
import { endStep, planStep, startStep } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { publish } from "./editions.ts";
import { DUES, id, MINE, PAGE, TIPS, value, type World, world } from "./support.ts";

const WHY = "The matter is settled.";
const close = (w: World, given: object = {}, who: "ann" | "bo" = "ann") =>
  w.done(who, C.closeProject, { project: TIPS, as: "resolved", why: WHY, supersededBy: null, ...given });
const stage = (w: World, who: "ann" | "bo" | "eve" = "bo", project: string = TIPS) =>
  w.done(who, C.projectStage, { project });
const reopen = (w: World) => w.done("ann", C.reopenProject, { project: TIPS, reason: "More came." });
const plan = async (w: World, given: object = {}) =>
  (
    await w.done("bo", planStep, {
      work: "Ask the clerk.",
      place: { on: "project", project: TIPS },
      project: null,
      day: null,
      apart: [],
      start: false,
      ...given,
    } as never)
  ).step.step;

export const Cases = casesObject({
  // canon:tg3dnr — A project's states
  "a stage is walked by its questions alone, and back by a withdrawal": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(
      [(await stage(w)).stage, (await stage(w)).stages[1]?.needs],
      ["forming", "question_with_evidence"],
    );
    const asked = await w.question("Did the port pay?");
    await w.draw(asked);
    assert.equal((await stage(w)).stage, "forming");
    await w.cite(asked, await w.read("A receipt."));
    await w.version(asked, "first");
    const under = await stage(w);
    assert.deepEqual([under.stage, under.stages[1]?.earnedBy], ["investigating", asked]);
    assert.equal(under.stages[2]?.needs, "question_concluded_or_case_published");
    const made = await w.conclude(asked, "first");
    assert.deepEqual([(await stage(w)).stage, (await stage(w)).stages[2]?.since], ["matured", made.conclusion?.at]);
    await w.done("bo", C.withdrawConclusion, { project: TIPS, question: asked, reason: WHY, was: made.act });
    assert.equal((await stage(w)).stage, "investigating");
    // One it left counts no more.
    await w.done("bo", C.setStance, {
      project: TIPS,
      question: asked,
      to: "left",
      reason: WHY,
      was: await w.lastAct(asked),
    });
    assert.equal((await stage(w)).stage, "forming");
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a stage that something withheld could decide is not told, whether or not it does": async (state, env) => {
    const w = await world(state, env);
    const secret = await w.question("Who told us?", { project: MINE });
    await w.draw(secret, "ann");
    const read = await stage(w, "bo");
    assert.deepEqual([read.stage, read.atLeast, read.withheld], ["undetermined", "forming", true]);
    assert.deepEqual(
      read.stages.map(({ reached, needs }) => [reached, needs]),
      [
        [true, null],
        [null, null],
        [null, null],
      ],
    );
    assert.equal((await stage(w, "ann")).stage, "forming");
    const { items, withheld } = await w.done("bo", C.stances, { project: TIPS, states: null, ...PAGE });
    assert.deepEqual([items, withheld], [[], true]);
    const page = await w.page("bo");
    assert.deepEqual(
      [page.questions.open, page.withheld, page.work.quietSince, page.work.withheld],
      [0, true, null, true],
    );
  },

  // canon:c8ww8a — Only owners deactivate and reactivate a project
  // canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
  // canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
  "an owner closes a project with what stays unknown, whatever goes on in it, and opens it again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    await w.objective();
    await w.condition([{ needs: "evidence", question: asked, capture: "A", connection: null }]);
    await plan(w);
    const standing = C.standingReader(w.projects);
    assert.equal(standing(TIPS), "open");
    assert.equal(
      await w.refused("bo", C.closeProject, { project: TIPS, as: "resolved", why: null, supersededBy: null }),
      "not_an_owner",
    );
    const { life, work } = await close(w);
    assert.deepEqual(
      [life.is === "closed" && [life.as, life.why?.words, life.left?.gaps.length, life.left?.state], work.open],
      [["resolved", WHY, 1, "not_met"], true],
    );
    assert.deepEqual(
      [standing(TIPS), (await stage(w)).stage, (await stage(w)).atLeast],
      ["closed", "closed", "investigating"],
    );
    assert.equal(
      await w.refused("ann", C.closeProject, { project: TIPS, as: "resolved", why: null, supersededBy: null }),
      "lifecycle_unchanged",
    );
    assert.equal((await w.page()).changedSinceClosed, false);
    // Closing refuses no act but to have the work watched, and the page says that something changed since.
    assert.equal(await w.refused("bo", C.watchWork, { project: TIPS, watched: true, reason: WHY }), "project_closed");
    await w.conclude(asked, "first");
    assert.equal((await w.page()).changedSinceClosed, true);
    assert.deepEqual([(await reopen(w)).life, standing(TIPS)], [{ is: "open" }, "open"]);
    const { history } = await w.done("bo", C.projectLife, { project: TIPS, ...PAGE });
    assert.deepEqual(
      history.items.map(({ is, why }) => [is, why?.words]),
      [
        ["reopened", "More came."],
        ["closed", WHY],
      ],
    );
  },

  // canon:1j31gn — An abandoned project never reads as a finished one
  // canon:c8ww8a — Only owners deactivate and reactivate a project
  "an abandoned project is authority's deactivation, the owner's words kept here alone": async (state, env) => {
    const w = await world(state, env);
    await w.objective();
    const standing = C.standingReader(w.projects);
    const { life } = await close(w, { as: "abandoned", why: "Nobody can go on." });
    assert.deepEqual(
      [life.is === "closed" && [life.as, life.why?.words, life.left?.state]],
      [["abandoned", "Nobody can go on.", "cannot_be_computed"]],
    );
    assert.deepEqual(
      [standing(TIPS), w.here.turns[TIPS]?.map(({ kind, reason }) => [kind, reason])],
      ["deactivated", [["abandoned", null]]],
    );
    assert.equal(
      await w.refused("ann", C.closeProject, { project: TIPS, as: "abandoned", why: null, supersededBy: null }),
      "lifecycle_unchanged",
    );
    await reopen(w);
    assert.equal(standing(TIPS), "open");
    // Deactivated by authority's own act it has kept no gaps, which closing it here as abandoned makes good, once.
    await w.done("ann", deactivateProject, { project: TIPS as never, reason: null });
    const bare = (await stage(w)).life;
    assert.deepEqual(bare.is === "closed" && [bare.as, bare.by, bare.left, bare.why], ["abandoned", "ann", null, null]);
    const good = (await close(w, { as: "abandoned", why: null })).life;
    assert.deepEqual([good.is === "closed" && good.left?.state, w.here.turns[TIPS]?.length], ["cannot_be_computed", 3]);
    // Closed here before too, it reads abandoned while it is deactivated, and as it was here after.
    await reopen(w);
    await close(w);
    await w.done("ann", deactivateProject, { project: TIPS as never, reason: null });
    assert.equal(standing(TIPS), "deactivated");
    await w.done("ann", reactivateProject, { project: TIPS as never });
    const again = (await stage(w)).life;
    assert.deepEqual([standing(TIPS), again.is === "closed" && again.as], ["closed", "resolved"]);
    assert.equal(standing(id("PROJ-2026-dddddddddddddddd")), null);
  },

  // canon:8q1yq0 — A fork does not disclose the original
  // canon:m3nb22 — A count is a disclosure
  "a closing names another project, or a gap, only to who may learn of it": async (state, env) => {
    const w = await world(state, env);
    const secret = await w.question("Who told us?", { project: MINE });
    await w.objective();
    await w.condition([{ needs: "evidence", question: secret, capture: "B", connection: null }], {}, "ann");
    assert.equal(
      await w.refused("ann", C.closeProject, {
        project: TIPS,
        as: "superseded",
        why: null,
        supersededBy: "PROJ-2026-dddddddddddddddd",
      }),
      "thing_unknown",
    );
    await close(w, { as: "superseded", supersededBy: MINE });
    const read = async (who: "ann" | "bo") => {
      const { life } = await stage(w, who);
      return life.is === "closed"
        ? [life.supersededBy, life.left?.gaps.length, life.left?.state, life.left?.withheld]
        : [];
    };
    assert.deepEqual(
      [await read("ann"), await read("bo")],
      [
        [MINE, 1, "not_met", false],
        [null, 0, "undetermined", true],
      ],
    );
  },

  // canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
  // canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
  // canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
  // canon:962bct — An imported finding is shown against the importing team's own bar
  "an owner's bar stands beside each finding and in the way of none, and the team's default is only offered": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.defaultBar = { capture: "C", connection: null };
    const { asked } = await w.evidenced("Did the port pay?");
    const against = async () => (await w.stance(asked)).reading.against;
    const none = await w.done("bo", C.projectBar, { project: TIPS, ...PAGE });
    assert.deepEqual(
      [none.bar, none.last, none.teamDefault, await against()],
      [null, null, w.here.defaultBar, { stands: "no_bar" }],
    );
    const declare = { project: TIPS, bar: { capture: "A", connection: null } as never, reason: WHY, was: null };
    assert.equal(await w.refused("bo", C.declareBar, declare), "not_an_owner");
    const made = await w.done("ann", C.declareBar, declare);
    assert.deepEqual(await against(), { stands: "short", on: ["capture"] });
    assert.equal((await w.conclude(asked, "first")).state, "concluded");
    assert.equal(await w.refused("ann", C.declareBar, declare), "moved");
    assert.equal(await w.refused("ann", C.declareBar, { ...declare, was: made.act }), "bar_unchanged");
    const taken = await w.done("ann", C.declareBar, { ...declare, bar: null, was: made.act });
    const { bar, last, history } = await w.done("bo", C.projectBar, { project: TIPS, ...PAGE });
    assert.deepEqual(
      [bar, last, history.items.map((one) => one.bar)],
      [null, taken.act, [null, { capture: "A", connection: null }]],
    );
    const ctx = await w.as("bo");
    const { bar: read, reading } = C.importReader(w.projects);
    assert.deepEqual([read(ctx, TIPS), read(ctx, null), read(ctx, MINE)], [null, w.here.defaultBar, "undetermined"]);
    assert.deepEqual(
      [(await reading(ctx, TIPS, asked))?.claim, await reading(ctx, DUES, asked)],
      ["It was not paid.", null],
    );
    assert.equal(value(C.barOf(w.projects, ctx, TIPS)), null);
  },

  // canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
  "work with nothing left to do is told of once for each spell, and never where no step was taken": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    await w.settle();
    assert.deepEqual([(await w.page()).work.quietSince, await w.told()], [null, []]);
    const step = await plan(w, { place: { on: "questions", questions: [asked] } });
    assert.equal((await w.page()).work.open, true);
    await w.done("bo", startStep, { step, takeOver: false });
    await w.done("bo", endStep, { step, note: null });
    await w.settle();
    const { quietSince } = (await w.page()).work;
    assert.notEqual(quietSince, null);
    const quiet = async (who: "bo" | "ann" | "eve" = "bo") =>
      (await w.items(who)).filter(({ kind }) => kind.name === "project_went_quiet");
    const [told] = await quiet();
    assert.deepEqual(
      [told?.summary.code, (await quiet("ann")).length, (await quiet("eve")).length],
      ["cannot_be_computed", 1, 0],
    );
    const more = await plan(w, { work: "Ask the auditor.", apart: [step] });
    assert.equal((await quiet()).length, 0);
    await w.done("bo", startStep, { step: more, takeOver: false });
    await w.done("bo", endStep, { step: more, note: null });
    await w.settle();
    assert.notDeepEqual((await quiet())[0]?.raised, told?.raised);
    await close(w);
    assert.equal((await quiet()).length, 0);
  },

  // canon:dcwvjr — A work product's readiness
  // canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  "a case is as ready as its own evidence says, and one published matures its project and shows its stake": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ready = (who: "bo" | "eve" = "bo") => w.done(who, C.caseReadiness, { project: TIPS, ...PAGE });
    assert.deepEqual([(await ready()).furthest, C.showStake(w.projects, TIPS).ok], ["absent", false]);
    const { draft } = await w.done("bo", startDraft, { project: TIPS, case: null, title: null });
    const [row] = (await ready()).cases.items;
    assert.deepEqual([row?.draft, row?.readiness, row?.internal], [draft, "draft", "not_yet_evaluated"]);
    value(C.registerEvaluations(w.projects, () => ({ internal: "passed", external: "failed" })));
    assert.deepEqual(
      [(await ready()).furthest, (await ready("eve")).draftsUnread, (await ready("eve")).cases.items],
      ["internally_checked", true, []],
    );
    const { asked, document } = await w.evidenced("Did the port pay?");
    w.here.stakes[TIPS] = { stake: "Two of us rent there.", since: "2026-12-01T00:00:00Z" as never };
    const edition = await publish(w, { project: TIPS, question: asked, papers: [document] });
    const published = await ready("eve");
    assert.deepEqual(
      [published.furthest, published.cases.items[0]?.case, published.cases.items[0]?.editions],
      ["distributed", edition.case, 1],
    );
    const read = await stage(w, "eve");
    assert.deepEqual([read.stage, read.stages[2]?.earnedBy], ["matured", edition.case]);
    value(C.showStake(w.projects, TIPS));
    await w.settle();
  },
});
