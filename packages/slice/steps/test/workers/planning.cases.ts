// Planning a step: what is asked before one is written, which questions one may serve, and how one nobody worked on
// goes again.
import assert from "node:assert/strict";
import { citeLeg, divideQuestion } from "@civicsmith/slice-citing";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { MINE, type Planning, planning, TIPS, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const FEES = "Who set the dock fees?";
const WORK = "Read the Board's minutes of June";
const on = (...questions: readonly string[]) => ({ on: "questions", questions }) as const;
const code = (w: World, given: Partial<Planning>, who: "ann" | "bo" | "dee" | "run" = "ann") =>
  w.refused(who, C.planStep, { ...planning(WORK), ...given });

export const Cases = casesObject({
  // canon:ytmrem — Step
  // canon:ysgr1e — A member or the system may do a step, and its record says which
  "a member plans a step in their words, with who and when, a day, and at work at once if they say so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const { step } = await w.done("bo", C.planStep, {
      ...planning(`  ${WORK}  `),
      place: on(question, question),
      project: TIPS,
      day: "2026-12-29",
      start: true,
    });
    assert.match(step.step, /^STEP-/);
    assert.equal(step.work.words, WORK);
    assert.deepEqual(step.place, { on: "questions", questions: [question] });
    assert.deepEqual([step.takenIn, step.plannedBy, step.proposed], [TIPS, "bo", null]);
    assert.deepEqual([step.state, step.doer, step.waiting], ["under_way", { by: "member", member: "bo" }, false]);
    assert.deepEqual(step.day, {
      day: "2026-12-29",
      why: null,
      setBy: "bo",
      stands: "near",
      heldByAction: false,
    });
    assert.deepEqual(step.outcomes, [{ question, outcome: null, judged: null, foundSince: false }]);
    assert.deepEqual(
      (await w.history(step.step, "dee")).map((one) => [one.did, one.by]),
      [
        ["planned", "bo"],
        ["day_set", "bo"],
        ["started", "bo"],
      ],
    );
  },

  // canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
  "each refusal of planning has its cause, and nothing is written": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const mine = await w.open("Is my rent lawful?", { project: MINE });
    const place = on(question);
    assert.equal(await code(w, { place }, "run"), "assistant_fenced");
    w.here.idle.add("bo");
    assert.equal(await code(w, { place }, "bo"), "capability_missing");
    w.here.idle.clear();
    assert.deepEqual(
      [
        await code(w, { place, project: TIPS }, "dee"),
        await code(w, { place: { on: "project", project: MINE } }, "bo"),
        await code(w, { place: on(mine) }, "bo"),
        await code(w, { place: on("INQ-none") }),
        await code(w, { place, work: "  " }),
        await code(w, { place, work: "one\ntwo" }),
        await code(w, { place, work: "x".repeat(C.STEP_TEXT_MAX.work + 1) }),
        await code(w, { place, day: "2026-02-30" }),
        await code(w, { place, day: "2026-12-21" }),
      ],
      [
        "project_absent",
        "project_absent",
        "question_unknown",
        "question_unknown",
        "text_malformed",
        "text_malformed",
        "text_malformed",
        "day_malformed",
        "day_malformed",
      ],
    );
    assert.equal(await w.atDoor("ann", "plan_step", { ...planning(WORK), place: on() }), "arguments_malformed");
    assert.deepEqual(await w.listed({ of: "question", question }), []);
  },

  // canon:4f53bk — Sight is asked before position
  "one who sees a project and has not joined it takes no part in its steps": async (state, env) => {
    let held: "invited" | "uninvited" | "joined" = "joined";
    const w = await world(state, env, { start: { position: () => held } });
    const place = { on: "project", project: TIPS } as const;
    const step = await w.plan("Hold the intake interview", { place });
    const codes = async () => [
      await code(w, { place }),
      await code(w, { project: TIPS }),
      await w.refused("ann", C.startStep, { step, takeOver: false }),
      await w.refused("ann", C.askForSteps, { over: "project", id: TIPS }),
    ];
    held = "uninvited";
    assert.deepEqual(new Set(await codes()), new Set(["not_a_participant"]));
    held = "invited";
    assert.deepEqual(new Set(await codes()), new Set(["not_joined"]));
    assert.equal(await w.refused("ann", C.readStep, { step }), "accepted");
  },

  // canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
  "a question that was divided takes no step": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("The Board approved the lease. No vote was held.");
    const question = await w.open(LEASE);
    const legs: string[] = [];
    for (const role of ["supports", "cuts_against"] as const) {
      const cited = { question, rests: { document, place: null }, role, stated: { capture: null, connection: null } };
      const more = { hunch: false, note: null, drafted: null, limited: false };
      legs.push((await w.done("ann", citeLeg, { ...cited, ...more })).leg.leg);
    }
    const step = await w.plan("Count the votes", await w.open(FEES));
    const before = await w.plan("Ask who voted", question);
    const { seen } = await w.done("ann", readQuestion, { question });
    const parts = legs.map((leg, i) => ({ question: `Was part ${i} so?`, drafted: null, about: [], legs: [leg] }));
    await w.done("ann", divideQuestion, { question, seen, reason: "Two questions.", parts, acknowledged: [] });
    assert.equal(await code(w, { place: on(question) }), "question_divided");
    assert.equal(await w.refused("ann", C.referStep, { step, question }), "question_divided");
    assert.equal(await w.refused("ann", C.askForSteps, { over: "question", id: question }), "question_divided");
    // One that referred to a step before is answered as it stands.
    const { step: same } = await w.done("ann", C.referStep, { step: before, question });
    assert.deepEqual(same.place, on(question));
  },

  // canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
  "a step like another is held until the member says that theirs is other work": async (state, env) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const same = await w.plan(WORK, lease);
    const like = await w.plan("Read the minutes of July and of June", fees, "bo").catch(() => null);
    assert.equal(like, null);
    const other = await w.plan("Ask the clerk for the board's minutes", fees);
    const asked = await w.done("dee", C.alikeSteps, { work: "READ the board's minutes, of Júne!" });
    assert.deepEqual(
      asked.steps.map((one) => [one.step.step, one.same]),
      [[same, true]],
    );
    assert.equal(asked.more, false);
    const args = { ...planning("Read the Board's minutes"), place: on(fees) };
    const refused = await w.ask("bo", C.planStep, args);
    assert.ok(!refused.ok && refused.code === "alike_unweighed");
    assert.deepEqual([...(refused.items ?? [])].sort(), [same, other].sort());
    assert.equal(await w.refused("bo", C.planStep, { ...args, apart: [same] }), "alike_unweighed");
    const planned = await w.plan(args.work, { ...args, apart: [same, other] }, "bo");
    // One ended or set aside does the work still.
    await w.done("bo", C.setStepAside, { step: planned, reason: null });
    assert.ok((await w.done("dee", C.alikeSteps, { work: args.work })).steps.some((one) => one.step.step === planned));
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a step the member may not see is neither named as alike nor held against theirs": async (state, env) => {
    const w = await world(state, env);
    const mine = await w.open("Is my rent lawful?", { project: MINE });
    await w.plan(WORK, mine);
    const question = await w.open(LEASE);
    assert.deepEqual(await w.done("bo", C.alikeSteps, { work: WORK }), { steps: [], more: false });
    assert.equal(await code(w, { place: on(question) }, "bo"), "accepted");
  },

  // canon:qyq0pc — What a shared step finds is available to every question that refers to it, and each project concludes for itself
  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  "a question refers to a step only where their sight is the same, judged by what the member sees": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const [mine, own] = [
      await w.open("Is my rent lawful?", { project: MINE }),
      await w.open("Was I given notice?", { project: MINE }),
    ];
    const step = await w.plan(WORK, lease);
    const refer = (one: string, question: string, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.referStep, { step: one, question });
    assert.equal(await refer(step, fees, "bo"), "accepted");
    assert.equal(await refer(step, fees, "bo"), "accepted");
    assert.deepEqual((await w.shown(step)).place, { on: "questions", questions: [lease, fees] });
    assert.deepEqual([await refer(step, mine), await refer(step, mine, "bo")], ["seen_apart", "question_unknown"]);
    assert.equal(await code(w, { place: on(lease, mine), work: "Compare the two" }), "seen_apart");

    const team = await w.plan("List every lease the city signed", {});
    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } });
    assert.deepEqual([await refer(team, lease), await refer(team, mine)], ["accepted", "seen_apart"]);
    assert.equal(await refer(placed, lease), "seen_apart");

    // Two questions of one private matter; once one is opened, the step is the team's through it.
    const narrow = await w.plan("Look up the rent board's rules", [mine, own]);
    assert.equal(await refer(narrow, lease), "seen_apart");
    assert.equal(await w.refused("bo", C.readStep, { step: narrow }), "step_unknown");
    await w.toTeam(mine);
    assert.deepEqual((await w.shown(narrow, "bo")).place, { on: "questions", questions: [mine] });
    assert.equal(await refer(narrow, lease, "bo"), "accepted");
    const third = await w.open("Who owns the building?", { project: MINE });
    assert.equal(await refer(narrow, third), "seen_apart");
  },

  "a step serves at most so many questions": async (state, env) => {
    const w = await world(state, env);
    const questions: string[] = [];
    for (let i = 0; i <= C.STEP_QUESTIONS_MAX; i += 1) questions.push(await w.open(`Was permit ${i} granted?`));
    const place = on(...questions);
    assert.equal(await code(w, { place }), "questions_over");
    const step = await w.plan(WORK, questions.slice(1));
    assert.equal(await w.refused("ann", C.referStep, { step, question: questions[0] ?? "" }), "questions_over");
  },

  // canon:tq4y33 — A step nobody started can be deleted; one that was worked on keeps its record
  "a step nobody worked on goes from the question it is deleted from, and whole with the last": async (state, env) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const step = await w.plan(WORK, [lease, fees]);
    const waiting = await w.plan("Write to the clerk", lease);
    await w.done("ann", C.setStepWait, { step: waiting, awaited: { on: "step", step }, project: TIPS });
    await w.done("bo", C.remindMeOfStep, { step, on: "2026-12-30" });
    const drop = (question: string | null, who: "ann" | "bo" = "ann", one: string = step) =>
      w.ask(who, C.deleteStep, { step: one, question });
    assert.deepEqual(await drop(null), { ok: false, code: "not_served" });
    assert.deepEqual(await drop("INQ-none"), { ok: false, code: "not_served" });
    assert.deepEqual(await drop(fees, "bo"), { ok: true, value: { deleted: step } });
    assert.deepEqual((await w.shown(step)).place, { on: "questions", questions: [lease] });
    assert.equal((await w.shown(waiting)).waits.length, 1);
    assert.deepEqual(await drop(lease), { ok: true, value: { deleted: step } });
    assert.equal(await w.refused("ann", C.readStep, { step }), "step_unknown");
    assert.deepEqual(Object.keys(w.held(step)), ["changed"]);
    // A wait for it went with it, and no read says that there was one.
    assert.deepEqual((await w.shown(waiting)).waits, []);
    assert.deepEqual(
      (await w.history(waiting)).map((one) => one.did),
      ["planned"],
    );

    const started = await w.plan(WORK, { place: on(lease), start: true });
    const costed = await w.plan("Buy the survey", lease);
    const { step: priced } = await w.done("ann", C.addStepCost, {
      step: costed,
      amount: "10",
      currency: "USD",
      what: "the survey",
    });
    assert.ok(priced.costs[0] !== undefined);
    await w.done("ann", C.removeStepCost, { step: costed, cost: priced.costs[0].cost });
    assert.deepEqual(
      [await drop(lease, "ann", started), await drop(lease, "ann", costed)].map((one) => !one.ok && one.code),
      ["step_worked_on", "step_worked_on"],
    );
  },

  // canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
  "a step for the team stays while a question refers to it, and goes by naming none": async (state, env) => {
    const w = await world(state, env);
    const lease = await w.open(LEASE);
    const step = await w.plan(WORK, {});
    await w.done("ann", C.referStep, { step, question: lease });
    const refused = await w.ask("bo", C.deleteStep, { step, question: null });
    assert.deepEqual(refused, { ok: false, code: "still_referred", items: [lease] });
    await w.done("bo", C.deleteStep, { step, question: lease });
    assert.deepEqual((await w.shown(step, "dee")).place, { on: "team", questions: [] });
    await w.done("bo", C.deleteStep, { step, question: null });
    assert.equal(await w.refused("ann", C.readStep, { step }), "step_unknown");

    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } });
    assert.equal(await w.refused("ann", C.deleteStep, { step: placed, question: lease }), "not_served");
    await w.done("bo", C.deleteStep, { step: placed, question: null });
    assert.deepEqual(await w.listed({ of: "project", project: TIPS }), []);
  },

  // canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
  "a reference made by mistake is taken back while nobody judged it, and never the last the member sees": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const step = await w.plan(WORK, { place: on(lease, fees), start: true });
    const off = (question: string) => w.refused("bo", C.unreferStep, { step, question });
    assert.equal(await off("INQ-none"), "not_served");
    const judging = { step, question: fees, note: null };
    const { outcome } = await w.done("bo", C.judgeOutcome, { ...judging, outcome: "helped", was: null });
    assert.equal(await off(fees), "outcome_stands");
    await w.done("bo", C.judgeOutcome, { ...judging, outcome: null, was: outcome.judged?.at ?? null });
    assert.deepEqual([await off(fees), await off(lease)], ["accepted", "last_question"]);
    const said = (await w.history(step)).map((one) => [one.did, one.question]);
    assert.deepEqual(said.at(-1), ["unreferred", fees]);
    const team = await w.plan("List every lease the city signed", {});
    await w.done("ann", C.referStep, { step: team, question: lease });
    assert.equal(await w.refused("ann", C.unreferStep, { step: team, question: lease }), "accepted");
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a step is reworded over the words the member read, and the earlier ones stay in its history": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan(WORK, await w.open(LEASE));
    const was = (await w.shown(step)).work.act;
    const reword = (work: string, over: string = was) => w.refused("bo", C.rewordStep, { step, work, was: over });
    assert.deepEqual([await reword(" "), await reword("Read July's", "act-none")], ["text_malformed", "step_moved"]);
    assert.equal(await reword("Read July's minutes"), "accepted");
    assert.equal(await reword("Read August's minutes"), "step_moved");
    assert.equal((await w.shown(step)).work.words, "Read July's minutes");
    assert.deepEqual(
      (await w.history(step)).map((one) => [one.did, one.wrote?.words, one.by]),
      [
        ["planned", WORK, "ann"],
        ["reworded", "Read July's minutes", "bo"],
      ],
    );
  },
});
