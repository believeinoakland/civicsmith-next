// Doing a step: started, taken over, ended and set aside, by members and in runs; and what it did for each question.
import assert from "node:assert/strict";
import type { CallerRun, RunId } from "@civicsmith/kernel-ops";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, DUES, id, MINE, TIPS, value, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const FEES = "Who set the dock fees?";
const WORK = "Read the Board's minutes of June";
const over = (kind: "question" | "project", item: string, run = "RUN-1"): CallerRun => ({
  id: run as RunId,
  context: { kind, item: id(item) },
});
const codeOf = (answer: { readonly ok: boolean; readonly code?: string }): string =>
  answer.ok ? "accepted" : String(answer.code);
const hand = async (w: World, step: string, run: CallerRun, who: "ann" | "bo" | "dee" | "run" = "ann") =>
  codeOf(C.handToRun(w.steps, null, await w.as(who), id(step), run));

export const Cases = casesObject({
  // canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
  // canon:ysgr1e — A member or the system may do a step, and its record says which
  "a step is started, taken over only when the member says so, ended, and started again": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan(WORK, await w.open(LEASE));
    const end = (note: string | null, who: "ann" | "bo" = "bo") => w.refused(who, C.endStep, { step, note });
    assert.equal(await end(null), "step_not_started");
    assert.equal((await w.begin(step)).step.state, "under_way");
    const start = (takeOver: boolean) => w.refused("bo", C.startStep, { step, takeOver });
    assert.deepEqual(
      [await start(false), await start(true), await start(true)],
      ["step_under_way", "accepted", "accepted"],
    );
    assert.deepEqual((await w.shown(step)).doer, { by: "member", member: "bo" });
    assert.equal(await end("x".repeat(C.STEP_TEXT_MAX.note + 1)), "text_malformed");
    assert.equal(await end("Nothing is said of a vote.\nThe pages stop at five.", "ann"), "accepted");
    const ended = await w.shown(step, "dee");
    assert.deepEqual(
      [ended.state, ended.closed?.by, ended.closed?.note?.words, ended.closed?.stopped],
      ["ended", "ann", "Nothing is said of a vote.\nThe pages stop at five.", null],
    );
    // A list and a package above are told when it ended, as its page is, since quiet is counted from then.
    const { step: listed } = await w.done("ann", C.referStep, { step, question: await w.open("Who signed it?") });
    const held = C.stepOf(w.steps, await w.as("dee"), step);
    assert.ok(held.ok && ended.closed !== null);
    assert.deepEqual([ended.ended, listed.ended, held.value.ended], Array(3).fill(ended.closed.at));
    assert.equal(ended.outcomes[0]?.outcome, null);
    assert.deepEqual(
      [await end(null), await w.refused("bo", C.setStepAside, { step, reason: null })],
      ["step_closed", "step_closed"],
    );
    const again = await w.begin(step);
    assert.deepEqual(
      [again.step.state, again.step.closed, again.step.ended, again.step.doer],
      ["under_way", null, null, { by: "member", member: "ann" }],
    );
    assert.deepEqual(
      (await w.history(step)).map((one) => one.did),
      ["planned", "started", "taken_over", "ended", "referred", "started"],
    );
  },

  // canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
  "a step planned or under way is set aside, and is not done": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const step = await w.plan(WORK, question);
    const { step: aside } = await w.done("bo", C.setStepAside, { step, reason: "The minutes are lost." });
    assert.deepEqual(
      [aside.state, aside.closed?.note?.words, aside.closed?.by],
      ["set_aside", "The minutes are lost.", "bo"],
    );
    // Nobody started it, so it goes still, and no question was served by it.
    const judged = { step, question, outcome: "dead_end", note: null, was: null } as const;
    assert.equal(await w.refused("ann", C.judgeOutcome, judged), "step_not_started");
    assert.equal(await w.refused("ann", C.deleteStep, { step, question }), "accepted");
  },

  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a project's own step is acted on by who joined it, and to others it is none": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } });
    assert.equal(await w.refused("dee", C.startStep, { step, takeOver: false }), "step_unknown");
    assert.equal(await w.refused("cy", C.startStep, { step, takeOver: false }), "step_unknown");
    assert.equal(await w.refused("bo", C.startStep, { step, takeOver: false }), "accepted");
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", C.endStep, { step, note: null }), "capability_missing");
  },

  // canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
  // canon:343836 — A write over a stale base is never silently applied
  // canon:jehs3j — After later data, a member working on a question may revise the step's outcome for it
  "each question has its own outcome, judged over what the member read, the earlier ones kept": async (state, env) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const step = await w.plan(WORK, { place: { on: "questions", questions: [lease, fees] } });
    const judge = (question: string, outcome: C.StepOutcome | null, was: string | null, who: "ann" | "bo" = "ann") =>
      w.ask(who, C.judgeOutcome, { step, question, outcome, note: `As ${who} reads it.`, was });
    assert.equal(codeOf(await judge(lease, "helped", null)), "step_not_started");
    await w.begin(step);
    assert.equal(codeOf(await judge("INQ-none", "helped", null)), "not_served");
    const first = value((await judge(lease, "helped", null)) as never) as { readonly outcome: C.OutcomeShown };
    assert.deepEqual(
      [first.outcome.outcome, first.outcome.judged?.by, first.outcome.judged?.note?.words],
      ["helped", "ann", "As ann reads it."],
    );
    assert.equal(codeOf(await judge(lease, "dead_end", null, "bo")), "step_moved");
    const second = value(
      (await judge(lease, "dead_end", first.outcome.judged?.at ?? "", "bo")) as never,
    ) as typeof first;
    assert.notEqual(second.outcome.judged?.at, first.outcome.judged?.at);
    assert.deepEqual(
      (await w.shown(step, "dee")).outcomes.map((one) => [one.question, one.outcome]),
      [
        [lease, "dead_end"],
        [fees, null],
      ],
    );
    await judge(lease, null, second.outcome.judged?.at ?? "");
    assert.deepEqual((await w.shown(step)).outcomes[0]?.judged, null);
    assert.deepEqual(
      (await w.history(step)).flatMap((one) =>
        one.did === "outcome_judged" ? [[one.by, one.said, one.question]] : [],
      ),
      [
        ["ann", { outcome: "helped" }, lease],
        ["bo", { outcome: "dead_end" }, lease],
        ["ann", { outcome: null }, lease],
      ],
    );
    const long = { step, question: fees, outcome: "helped", note: " ", was: null } as const;
    assert.equal(await w.refused("ann", C.judgeOutcome, long), "text_malformed");
  },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "a member hands a step to a run it can be done in, and to no other": async (state, env) => {
    const w = await world(state, env);
    const [lease, fees, mine] = [
      await w.open(LEASE),
      await w.open(FEES),
      await w.open("Is my rent lawful?", { project: MINE }),
    ];
    const step = await w.plan(WORK, lease);
    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } });
    const narrow = await w.plan("Look up the rent board's rules", mine);
    const team = await w.plan("List every lease the city signed", {});
    const record: CallerRun = { id: "RUN-3" as RunId, context: { kind: "record" } };
    assert.deepEqual(
      [
        await hand(w, "STEP-none", over("question", lease)),
        await hand(w, step, record),
        await hand(w, step, over("question", fees)),
        await hand(w, team, over("question", lease)),
        await hand(w, placed, over("project", DUES)),
        await hand(w, narrow, over("project", TIPS)),
        await hand(w, step, over("question", lease), "run"),
        await hand(w, placed, over("project", TIPS), "dee"),
      ],
      [
        "step_unknown",
        "run_apart",
        "run_apart",
        "run_apart",
        "run_apart",
        "run_apart",
        "not_a_session",
        "step_unknown",
      ],
    );
    assert.deepEqual(
      [
        await hand(w, step, over("project", MINE, "RUN-2")),
        await hand(w, placed, over("project", TIPS)),
        await hand(w, narrow, over("project", MINE, "RUN-2")),
        await hand(w, team, over("project", TIPS)),
      ],
      ["accepted", "accepted", "accepted", "accepted"],
    );
    assert.equal(await hand(w, step, over("project", MINE, "RUN-2")), "accepted");
    assert.equal(await hand(w, step, over("project", TIPS)), "step_under_way");
    w.here.idle.add("bo");
    assert.equal(await hand(w, step, over("project", TIPS), "bo"), "capability_missing");
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a step done in a run names the system and who started it, alike whatever the run was over": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const [open, hidden] = [await w.plan(WORK, question), await w.plan("Ask for the ledger", question)];
    await hand(w, open, over("question", question));
    await hand(w, hidden, over("project", MINE, "RUN-2"));
    const [one, other] = [await w.shown(open, "bo"), await w.shown(hidden, "bo")];
    assert.deepEqual(one.doer, { by: "system", startedBy: "ann" });
    assert.deepEqual({ ...other, step: null, work: null, at: null }, { ...one, step: null, work: null, at: null });
    assert.deepEqual(
      (await w.history(hidden, "bo")).map((act) => [act.did, act.by, act.said]),
      [
        ["planned", "ann", null],
        ["handed_to_run", "ann", null],
      ],
    );
  },

  // canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
  "a run that ends leaves its steps ended, one that was stopped sets them aside, and neither judges": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const [done, cut, taken] = [
      await w.plan(WORK, question),
      await w.plan("Ask for the ledger", question),
      await w.plan("Walk the harbor", question),
    ];
    await hand(w, done, over("project", TIPS));
    await hand(w, taken, over("project", TIPS));
    await hand(w, cut, over("project", MINE, "RUN-2"));
    await w.begin(taken, "bo", true);
    C.runLeft(w.steps, "RUN-1" as RunId, { ended: true });
    C.runLeft(w.steps, "RUN-1" as RunId, { stopped: "budget_spent" as never });
    C.runLeft(w.steps, "RUN-2" as RunId, { stopped: "budget_spent" as never });
    const [ended, stopped] = [await w.shown(done), await w.shown(cut)];
    assert.deepEqual([ended.state, ended.closed?.by, ended.closed?.stopped], ["ended", null, null]);
    assert.deepEqual([stopped.state, stopped.closed?.by, stopped.closed?.stopped], ["set_aside", null, "budget_spent"]);
    assert.equal(ended.outcomes[0]?.outcome, null);
    assert.equal((await w.shown(taken)).state, "under_way");
    assert.equal((await w.history(done)).filter((one) => one.did === "ended").length, 1);
    // Whoever does it next does it anew.
    await w.begin(cut, "bo");
    assert.deepEqual((await w.shown(cut)).doer, { by: "member", member: "bo" });
  },

  // canon:fxd85v — Another package's handle may join a transaction open in the same scope
  "a hand-over joins the transaction of the package that starts the run, and is undone with it": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan(WORK, {});
    const ctx = await w.as("ann");
    const by = { producedBy: { component: "@civicsmith/slice-above", version: "1.0.0" }, actor: actor("ann") } as never;
    transact(w.aboveStore, by, (tx) => {
      assert.equal(C.handToRun(w.steps, tx, ctx, id(step), over("project", TIPS)).ok, true);
      return { ok: false, code: "undone" } as const;
    });
    assert.equal((await w.shown(step)).state, "planned");
    transact(w.aboveStore, by, (tx) => C.handToRun(w.steps, tx, ctx, id(step), over("project", TIPS)));
    assert.equal((await w.shown(step)).state, "under_way");
  },

  // canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
  // canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
  "the feed says what was done on each step, by whom, and how it then stood": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const step = await w.plan(WORK, { place: { on: "questions", questions: [question] }, project: MINE });
    await hand(w, step, over("project", MINE, "RUN-2"));
    C.runLeft(w.steps, "RUN-2" as RunId, { ended: true });
    const gone = await w.plan("Ask for the ledger", question);
    await w.done("ann", C.deleteStep, { step: gone, question });
    const { changes, next } = C.stepsChangedAfter(w.steps, null, 100);
    assert.deepEqual(
      changes.map((one) => [one.step, one.did, one.by, one.byMember, one.state, one.project, one.questions]),
      [
        [step, "planned", "ann", true, "planned", MINE, [question]],
        [step, "handed_to_run", "ann", true, "under_way", MINE, [question]],
        [step, "ended", null, false, "ended", MINE, [question]],
        [gone, "planned", "ann", true, "planned", null, [question]],
        [gone, "deleted", "ann", true, "planned", null, [question]],
      ],
    );
    const positions = changes.map((one) => one.position);
    assert.deepEqual(
      positions,
      [...positions].sort((a, b) => a - b),
    );
    const rest = C.stepsChangedAfter(w.steps, positions[2] ?? null, 1);
    assert.deepEqual([rest.changes.length, rest.changes[0]?.step, rest.next], [1, gone, positions[3]]);
    assert.deepEqual(C.stepsChangedAfter(w.steps, next, 10), { changes: [], next });
  },
});
