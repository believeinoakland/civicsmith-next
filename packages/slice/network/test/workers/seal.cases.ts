// What a week's seal lists, when it is made, and that it is made once: seen through the weeks a case would open.
import assert from "node:assert/strict";
import type { Instant, Outcome, TeamSlug } from "@civicsmith/kernel-grammar";
import { projectedChanges } from "@civicsmith/kernel-record";
import { fire, parsePhase, registerConsumer } from "@civicsmith/kernel-scheduler";
import {
  bindPackage,
  run as change,
  declareTable,
  lastWholePurge,
  openStore,
  parseStoreName,
  purge,
  read,
  registerHoldCheck,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { type Case, casesObject } from "@civicsmith/workers-test/cases";
import { armWeeklySeal, gatherWorked, NETWORK_PACKAGE, sealHealth, startNetwork } from "../../contract.ts";
import { GATHERED, LINES, PRODUCED_BY, ROW_LINES, SYSTEM } from "../../src/tables.ts";
import {
  type Answering,
  bound,
  comment,
  create,
  DAY,
  DREDGING,
  dropDerived,
  HIDDEN,
  HOUR,
  health,
  id,
  LEASE,
  limit,
  MONDAY,
  mondayAfter,
  remove,
  retire,
  revise,
  run,
  share,
  value,
  WEEK,
  weeksOf,
  world,
} from "./support.ts";

const refused = (outcome: Outcome<unknown, string, object>, detail: object): void =>
  assert.deepEqual({ ...outcome }, { ok: false, code: "registration_refused", ...detail });

const W50 = "2026-W50";

/** Two weeks sealed by a copy whose every run stops after one thing done. */
const spendingItsBudget =
  (answering: Answering): Case =>
  async (state, env) => {
    const w = await world(state, env, null, state.storage, 1);
    const notes = [create(w, "note"), create(w, "note", { in: DREDGING })];
    w.now.at += WEEK;
    const late = create(w, "note");
    w.now.answering = answering;
    await mondayAfter(w, 2);
    let firings = 0;
    while (health(w).unsealed !== null) {
      const { held, next } = await fire(w.scheduler);
      assert.deepEqual(held, []);
      assert.ok(++firings < 40);
      if (health(w).unsealed === null) break;
      assert.ok(next !== null, "it goes on by itself");
      // An hour on, an asking put off is due again, and fails in the same run as more is sealed.
      w.now.at = Math.max(w.now.at + HOUR, Date.parse(next));
    }
    assert.ok(firings > 2, "one run was not enough");
    assert.deepEqual(weeksOf(w, notes[0]?.id ?? LEASE), [W50]);
    assert.deepEqual(weeksOf(w, notes[1]?.id ?? LEASE, DREDGING), [W50]);
    assert.deepEqual(weeksOf(w, late.id), ["2026-W51"]);
  };

export const Cases = casesObject({
  // canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
  "a member's authored write counts, and what it cites; the assistant's, a scheduled and a mechanical one do not":
    async (state, env) => {
      const w = await world(state, env);
      const [cited, proposed, severed, unworked] = [0, 1, 2, 3].map(() => create(w, "paper", { by: "scheduler" }));
      assert.ok(cited && proposed && severed && unworked);
      const mine = create(w, "note", {
        cites: [cited.id, { target: proposed.id, status: "proposed" }, { target: severed.id, status: "severed" }],
      });
      const byAssistant = create(w, "note", { by: "assistant", cites: [unworked.id] });
      const byScheduler = create(w, "note", { by: "scheduler", cites: [unworked.id] });
      const tidied = revise(w, byScheduler, { cites: [unworked.id], mechanical: true });
      await mondayAfter(w, 1);
      await run(w);
      for (const one of [mine, cited, proposed]) assert.deepEqual(weeksOf(w, one.id), [W50]);
      for (const one of [severed, unworked, byAssistant, byScheduler, tidied]) assert.deepEqual(weeksOf(w, one.id), []);
      assert.deepEqual(weeksOf(w, cited.id, DREDGING), [], "another project did not work on it");
    },

  // canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  "a week of nothing but work on rows wakes the copy and is sealed, and a purge of the project clears its lines":
    async (state, env) => {
      const w = await world(state, env);
      value(registerHoldCheck(w.store, async () => false));
      const at = () => new Date(w.now.at).toISOString() as Instant;
      const [mine, runs, nowhere, later] = ["STEP-1", "STEP-2", "STEP-3", "STEP-4"].map((one) => id(one));
      assert.ok(mine && runs && nowhere && later);
      let position = 0;
      const step = (row: typeof mine, project: typeof LEASE | null, byMember = true) =>
        w.now.steps.push({ position: ++position, row, project, at: at(), byMember });
      step(runs, LEASE, false);
      step(nowhere, null);
      step(mine, LEASE);
      step(mine, LEASE);
      w.now.drafts.push({ position: 1, row: id("CDRA-1"), project: DREDGING, at: at(), byMember: true });
      // What was done to prepare a case has a feed in each of three packages, whose positions meet.
      for (const [which, row] of [
        ["evidence", "DRAFT-1"],
        ["checks", "DRAFT-2"],
        ["prepared", "PREP-1"],
      ] as const)
        w.now.preparations[which].push({ position: 1, row, project: DREDGING, at: at(), byMember: true });
      // A decision on something noticed has no id of its own.
      w.now.understanding.push({ position: 1, row: "decision/1", project: DREDGING, at: at(), byMember: true });
      w.now.aspirations.push({ position: 1, row: id("GOAL-1"), project: DREDGING, at: at(), byMember: true });
      // What else its feed tells of a determination is a change of the record, told there.
      w.now.cures.push({ position: 1, row: "made/1", project: DREDGING, at: at(), byMember: false });
      w.now.cures.push({ position: 2, row: "cured/2", project: DREDGING, at: at(), byMember: true });
      w.now.actions.push({ position: 1, row: "action/1", project: DREDGING, at: at(), byMember: true });
      // That a date passed is nobody's act.
      w.now.dates.push({ position: 1, row: "date/1", project: DREDGING, at: at(), byMember: false });
      w.now.dates.push({ position: 2, row: "date/2", project: DREDGING, at: at(), byMember: true });
      assert.equal(await armWeeklySeal(w.network), new Date(MONDAY + WEEK).toISOString());
      await mondayAfter(w, 1);
      step(later, LEASE);
      await run(w);
      const lines = () =>
        value(read(w.given.store, sql`SELECT week, project, record FROM ${ROW_LINES} ORDER BY record`)).map((one) => [
          one.week,
          one.project,
          one.record,
        ]);
      const others = [
        [W50, DREDGING, "CDRA-1"],
        [W50, DREDGING, "DRAFT-1"],
        [W50, DREDGING, "DRAFT-2"],
        [W50, DREDGING, "GOAL-1"],
        [W50, DREDGING, "PREP-1"],
        [W50, DREDGING, "action/1"],
        [W50, DREDGING, "cured/2"],
        [W50, DREDGING, "date/2"],
        [W50, DREDGING, "decision/1"],
      ];
      const inOrder = (rows: readonly unknown[][]) => [...rows].sort((a, b) => (String(a[2]) < String(b[2]) ? -1 : 1));
      assert.deepEqual(lines(), inOrder([...others, [W50, LEASE, mine]]));
      assert.equal(w.now.asked.length, 1, "the week has its timestamp");
      assert.deepEqual(weeksOf(w, mine), [], "nobody is told of a line nothing can open");
      await mondayAfter(w, 2);
      await run(w);
      assert.deepEqual(lines(), inOrder([...others, [W50, LEASE, mine], ["2026-W51", LEASE, later]]));
      value(await purge(w.store, value(parseStoreName(w.storeName)), { form: "bundle", bundle: LEASE }));
      assert.deepEqual(lines(), others);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "work on rows gathered as an export begins is sealed with its week in the copy, once, and here too": async (
    state,
    env,
  ) => {
    let w = await world(state, env);
    const [before, after] = [id("STEP-1"), id("STEP-2")];
    const step = (position: number, row: typeof before) =>
      w.now.steps.push({
        position,
        row,
        project: LEASE,
        at: new Date(w.now.at).toISOString() as Instant,
        byMember: true,
      });
    const lines = () =>
      value(read(w.given.store, sql`SELECT week, record FROM ${ROW_LINES} ORDER BY record`)).map((one) => [
        one.week,
        one.record,
      ]);
    step(1, before);
    gatherWorked(w.network);
    await armWeeklySeal(w.network);
    await run(w);
    assert.deepEqual(lines(), [], "the week is not over");
    // The copy put back: its feeds of rows come back empty.
    dropDerived(w);
    w.now.steps.length = 0;
    w = await world(state, env, w);
    assert.equal(await armWeeklySeal(w.network), new Date(MONDAY + WEEK).toISOString());
    step(2, after);
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(lines(), [
      [W50, before],
      [W50, after],
    ]);
    assert.equal(await armWeeklySeal(w.network), null);
  },

  "a comment, a change of state and a kept branch count, and cite nothing": async (state, env) => {
    const w = await world(state, env);
    const paper = create(w, "paper", { by: "scheduler" });
    const [commented, retired, branched] = [0, 1, 2].map(() =>
      create(w, "note", { by: "scheduler", cites: [paper.id] }),
    );
    assert.ok(commented && retired && branched);
    revise(w, branched, { by: "scheduler", cites: [paper.id] });
    comment(w, commented);
    retire(w, retired);
    revise(w, branched, { cites: [paper.id] });
    await mondayAfter(w, 1);
    await run(w);
    for (const one of [commented, retired, branched]) assert.deepEqual(weeksOf(w, one.id), [W50]);
    assert.deepEqual(weeksOf(w, paper.id), []);
  },

  "a cascade's flag is no member's work": async (state, env) => {
    const w = await world(state, env);
    const paper = create(w, "paper", { by: "scheduler" });
    const resting = create(w, "paper", { by: "scheduler", cites: [paper.id], focus: LEASE });
    const place = { scope: "corpus" } as const;
    remove(w, paper);
    const told = projectedChanges(w.given.projector, place, null, 100).happened;
    assert.ok(told.some((one) => one.happened === "changed" && one.change.change === "flagged"));
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(weeksOf(w, resting.id), []);
  },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  "a team-wide record counts for the project it names as its focus alone, and no line names a project": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const paper = create(w, "paper", { by: "scheduler" });
    const plan = create(w, "question", { focus: DREDGING, cites: [paper.id] });
    const free = create(w, "question", { cites: [paper.id] });
    const lost = create(w, "question", { focus: id("PROJ-2026-none000000000000") });
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(weeksOf(w, plan.id, DREDGING), [W50]);
    assert.deepEqual(weeksOf(w, paper.id, DREDGING), [W50]);
    assert.deepEqual(weeksOf(w, plan.id), []);
    for (const project of [LEASE, DREDGING])
      for (const one of [free.id, lost.id, LEASE, DREDGING]) assert.deepEqual(weeksOf(w, one, project), []);
    assert.equal(health(w).leftOut, null, "a record that names no project was not left out for want of an answer");
  },

  "a team-wide record that belongs to several projects counts for each held, and no line of one names it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const paper = create(w, "paper", { by: "scheduler" });
    const lost = id("PROJ-2026-none000000000000");
    const shared = create(w, "question", { focus: [LEASE, DREDGING, lost, paper.id], cites: [paper.id] });
    // A project's own record, which nobody can write here: another's id stands for it.
    w.now.projects = [LEASE, DREDGING, paper.id];
    await mondayAfter(w, 1);
    await run(w);
    for (const project of [LEASE, DREDGING])
      for (const one of [shared.id, paper.id]) assert.deepEqual(weeksOf(w, one, project), [W50]);
    const own = read(w.given.store, sql`SELECT record FROM ${LINES} WHERE project = ${paper.id}`);
    assert.deepEqual(value(own), [{ record: shared.id }]);
    assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: null });
  },

  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  "the first change of a week wakes the copy at the week's end, and an idle copy holds no alarm": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    assert.equal(await armWeeklySeal(w.network), null);
    const note = create(w, "note");
    assert.equal(await armWeeklySeal(w.network), "2026-12-14T00:00:00.000Z");
    assert.equal(w.now.alarm, MONDAY + WEEK);
    // Another consumer's later alarm is pulled earlier.
    w.now.alarm = MONDAY + 30 * DAY;
    await armWeeklySeal(w.network);
    assert.equal(w.now.alarm, MONDAY + WEEK);
    w.now.at = MONDAY + WEEK - 1;
    await run(w);
    assert.deepEqual(weeksOf(w, note.id), [], "not before the week has ended");
    w.now.at = MONDAY + WEEK;
    const report = await run(w);
    assert.deepEqual(report.held, []);
    assert.equal(report.next, null);
    assert.deepEqual(weeksOf(w, note.id), [W50]);
    assert.equal(w.now.asked.length, 1, "one timestamp for the week");
    assert.equal(await armWeeklySeal(w.network), null);
    await mondayAfter(w, 20);
    assert.equal(w.now.alarm, null);
  },

  "one timestamp is asked for the whole team's week, and a week without a member's work has neither seal nor timestamp":
    async (state, env) => {
      const w = await world(state, env);
      create(w, "note");
      create(w, "note", { in: DREDGING });
      create(w, "note", { by: "bo", in: HIDDEN });
      await mondayAfter(w, 1);
      await run(w);
      assert.equal(w.now.asked.length, 1);
      const later = create(w, "note", { by: "scheduler" });
      await mondayAfter(w, 2);
      await run(w);
      assert.equal(w.now.asked.length, 1);
      assert.deepEqual(weeksOf(w, later.id), []);
      assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: null });
    },

  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  "weeks missed while the copy was off are sealed when it runs, each with its own work alone": async (state, env) => {
    const w = await world(state, env);
    const [early, late] = [create(w, "paper", { by: "scheduler" }), create(w, "paper", { by: "scheduler" })];
    const note = create(w, "note", { cites: [early.id] });
    const plan = create(w, "question", { focus: LEASE });
    const steady = create(w, "question", { focus: LEASE });
    const dropped = create(w, "question", { focus: LEASE, cites: [early.id] });
    w.now.at = MONDAY + 3 * WEEK + HOUR;
    revise(w, note, { cites: [early.id, late.id] });
    // What it named as its focus three weeks ago cannot be told any more, nor what a record removed since did.
    revise(w, plan, {});
    remove(w, dropped);
    comment(w, steady);
    assert.deepEqual(health(w).unsealed, { week: W50, why: null });
    w.now.at = MONDAY + 5 * WEEK;
    await armWeeklySeal(w.network);
    await run(w);
    assert.deepEqual(weeksOf(w, note.id), [W50, "2026-W53"]);
    assert.deepEqual(weeksOf(w, early.id), [W50, "2026-W53"]);
    assert.deepEqual(weeksOf(w, late.id), ["2026-W53"]);
    assert.deepEqual(weeksOf(w, plan.id), ["2026-W53"]);
    assert.deepEqual(weeksOf(w, steady.id), [W50, "2026-W53"], "a comment changes no focus");
    assert.equal(w.now.asked.length, 2);
  },

  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  "a record limited to a project, or shared with more, after the week ended gives no line for that week": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const cited = create(w, "paper", { by: "scheduler" });
    const first = create(w, "paper", { cites: [cited.id] });
    const kept = create(w, "paper", { restrictedTo: [LEASE], focus: LEASE });
    const shared = create(w, "paper", { restrictedTo: [LEASE], focus: LEASE });
    // While the first week waits for this one, the feed is read past the limiting before the second week is asked of.
    const slow = create(w, "question", { focus: "unknown" });
    w.now.at += WEEK;
    const second = create(w, "paper", { cites: [cited.id] });
    w.now.at += WEEK;
    limit(w, first);
    limit(w, second);
    share(w, shared);
    await mondayAfter(w, 3);
    await run(w);
    w.now.focus.set(slow.id, LEASE);
    w.now.at += 2 * DAY;
    await run(w);
    assert.deepEqual(weeksOf(w, slow.id), [W50]);
    assert.deepEqual(weeksOf(w, kept.id), [W50], "limited as it was made, it was the project's then");
    assert.deepEqual(weeksOf(w, first.id), ["2026-W52"], "the limiting is work of its own week");
    assert.deepEqual(weeksOf(w, second.id), ["2026-W52"]);
    assert.deepEqual(weeksOf(w, shared.id), [], "nor is the sharing told as work");
    assert.deepEqual(weeksOf(w, cited.id), []);
  },

  "work deleted in its own week still counts": async (state, env) => {
    const w = await world(state, env);
    const paper = create(w, "paper", { by: "scheduler" });
    remove(w, create(w, "question", { focus: LEASE, cites: [paper.id] }));
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(weeksOf(w, paper.id), [W50]);
  },

  "a week waits three days for a focus its owner cannot say, and keeps what the others said": async (state, env) => {
    const w = await world(state, env);
    const slow = create(w, "question", { focus: "unknown" });
    const quick = create(w, "question", { focus: LEASE });
    await mondayAfter(w, 1);
    const report = await run(w);
    assert.deepEqual(report.held, []);
    assert.deepEqual(health(w).unsealed, { week: W50, why: "focus_unsaid" });
    assert.equal(w.now.asked.length, 0);
    // What was said stands, though its owner says otherwise since.
    w.now.focus.set(quick.id, DREDGING);
    w.now.focus.set(slow.id, LEASE);
    w.now.at += 2 * DAY;
    await run(w);
    assert.deepEqual(weeksOf(w, slow.id), [W50]);
    assert.deepEqual(weeksOf(w, quick.id), [W50]);
    assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: null });
  },

  "after three days a week is sealed without the record whose focus was never said, and the operator is told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const slow = create(w, "question", { focus: "unknown" });
    const quick = create(w, "question", { focus: LEASE });
    await mondayAfter(w, 1);
    const began = w.now.at;
    let next = (await run(w)).next;
    let asked = 1;
    for (; next !== null; asked++) {
      w.now.at = Date.parse(next);
      assert.ok(w.now.at <= began + 3 * DAY + 60_000, "never past the third day");
      next = (await run(w)).next;
    }
    assert.ok(w.now.at >= began + 3 * DAY && asked < 20);
    assert.deepEqual(weeksOf(w, quick.id), [W50]);
    assert.deepEqual(weeksOf(w, slow.id), []);
    assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: W50 });
    w.now.focus.set(slow.id, LEASE);
    await mondayAfter(w, 2);
    await run(w);
    assert.deepEqual(weeksOf(w, slow.id), [], "nothing is added to a sealed week");
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a focus said only once its project was sealed comes too late, and the operator is told": async (state, env) => {
    const w = await world(state, env);
    const slow = create(w, "question", { focus: "unknown" });
    const note = create(w, "note");
    await mondayAfter(w, 1);
    await run(w);
    w.now.at += 3 * DAY;
    w.now.draws = 1;
    assert.deepEqual((await fire(w.scheduler)).threw, ["weekly-seal"], "stopped between the project and the week");
    w.now.draws = Number.POSITIVE_INFINITY;
    w.now.focus.set(slow.id, LEASE);
    w.now.at += HOUR;
    await run(w);
    assert.deepEqual(weeksOf(w, note.id), [W50]);
    assert.deepEqual(weeksOf(w, slow.id), []);
    assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: W50 });
  },

  "a week left with nothing to seal, for want of the one focus never said, is told to the operator": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    create(w, "question", { focus: "unknown" });
    await mondayAfter(w, 1);
    await run(w);
    w.now.at += 3 * DAY;
    assert.equal((await run(w)).next, null);
    assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: W50 });
    assert.equal(w.now.asked.length, 0, "no seal, and so no timestamp");
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a run that spends its budget is not held, and the next goes on": spendingItsBudget("good"),
  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a run that spends its budget while an asking fails is not held either": spendingItsBudget({ throws: true }),

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a sealing that failed once every week was closed leaves no wake in the past, though the projects go unread": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const note = create(w, "note");
    await mondayAfter(w, 1);
    let fails = true;
    Object.defineProperty(w.now, "projects", {
      get: () => {
        if (weeksOf(w, note.id).length === 0) return [LEASE];
        if (!fails) return null;
        fails = false;
        throw new Error("the projects failed");
      },
    });
    const first = await fire(w.scheduler);
    assert.deepEqual([first.threw, first.held, fails], [["weekly-seal"], [], false]);
    w.now.at = Date.parse(first.next ?? "");
    const { held, next } = await run(w);
    assert.deepEqual(held, []);
    assert.equal(next, "2026-12-21T00:00:00.000Z", "the present week's end");
  },

  "a record written again while its focus is awaited is left out, since the focus said then may be another": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const slow = create(w, "question", { focus: "unknown" });
    create(w, "note");
    await mondayAfter(w, 1);
    await run(w);
    revise(w, slow, {});
    w.now.focus.set(slow.id, LEASE);
    w.now.at += DAY;
    await run(w);
    assert.equal(health(w).unsealed, null);
    assert.deepEqual(weeksOf(w, slow.id), []);
  },

  "an owner that registered no focus reader is not waited for": async (state, env) => {
    const w = await world(state, env);
    create(w, "loose");
    const note = create(w, "note");
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(weeksOf(w, note.id), [W50]);
    assert.equal(health(w).leftOut, W50);
  },

  "while the projects cannot be read nothing is sealed, it is asked again later each time, and the operator is told":
    async (state, env) => {
      const w = await world(state, env);
      const note = create(w, "note");
      w.now.projects = null;
      await mondayAfter(w, 1);
      let waited = 0;
      for (let i = 0; i < 16; i++) {
        const { next, held } = await run(w);
        assert.deepEqual(held, []);
        assert.ok(next !== null);
        const wait = Date.parse(next) - w.now.at;
        assert.ok(wait >= waited && wait <= DAY, `${wait} after ${waited}`);
        waited = wait;
        assert.deepEqual(health(w).unsealed, { week: W50, why: "projects_unread" });
        w.now.at = Date.parse(next);
      }
      assert.equal(waited, DAY);
      assert.equal(w.now.asked.length, 0);
      w.now.projects = [LEASE, DREDGING, HIDDEN];
      await run(w);
      assert.deepEqual(weeksOf(w, note.id), [W50]);
      assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: null });
    },

  "while no team is recorded nothing is sealed": async (state, env) => {
    const w = await world(state, env);
    const note = create(w, "note");
    w.now.team = null;
    await mondayAfter(w, 1);
    const { next, held } = await run(w);
    assert.deepEqual(held, []);
    assert.ok(next !== null && Date.parse(next) > w.now.at);
    assert.deepEqual(health(w).unsealed, { week: W50, why: "team_unrecorded" });
    w.now.team = "harbor-watch" as TeamSlug;
    w.now.at = Date.parse(next);
    await run(w);
    assert.deepEqual(weeksOf(w, note.id), [W50]);
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "stopped at any step and started again, a week is sealed once, with one timestamp": async (state, env) => {
    let w = await world(state, env);
    const notes = [create(w, "note"), create(w, "note", { in: DREDGING }), create(w, "question", { focus: LEASE })];
    await mondayAfter(w, 1);
    // The randomness is drawn once in each step, so a run let draw one more time stops one step later.
    let stops = 0;
    for (; ; stops++) {
      w.now.draws = stops === 0 ? 0 : 1;
      const { threw } = await fire(w.scheduler);
      if (threw.length === 0) break;
      assert.ok(stops < 10);
      assert.equal(w.now.asked.length, 0);
      w = await world(state, env, w);
      w.now.at += HOUR;
    }
    assert.equal(stops, 3, "before the first project, the second and the week");
    w.now.draws = Number.POSITIVE_INFINITY;
    await run(w);
    assert.equal(w.now.asked.length, 1);
    assert.deepEqual(weeksOf(w, notes[0]?.id ?? LEASE), [W50]);
    assert.deepEqual(weeksOf(w, notes[1]?.id ?? LEASE, DREDGING), [W50]);
    assert.deepEqual(weeksOf(w, notes[2]?.id ?? LEASE), [W50]);
  },

  "a project created within the week is sealed with it": async (state, env) => {
    const w = await world(state, env);
    w.now.projects = [LEASE, HIDDEN];
    w.now.at += DAY;
    w.now.projects = [LEASE, DREDGING, HIDDEN];
    const note = create(w, "note", { in: DREDGING });
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(weeksOf(w, note.id, DREDGING), [W50]);
  },

  // canon:0c6kn6 — Purge
  "a purge of a record clears its lines, and one of the store clears every seal": async (state, env) => {
    const w = await world(state, env);
    value(registerHoldCheck(w.store, async () => false));
    const [gone, kept] = [create(w, "paper", { by: "scheduler" }), create(w, "paper", { by: "scheduler" })];
    create(w, "note", { cites: [gone.id, kept.id] });
    await mondayAfter(w, 1);
    await run(w);
    const name = value(parseStoreName(w.storeName));
    const report = value(await purge(w.store, name, { form: "bundle", bundle: gone.id }));
    const cleared = report.counts.filter((one) => one.owner === "@civicsmith/slice-network" && one.cleared > 0);
    assert.deepEqual(
      cleared.map(({ table, cleared: rows }) => [table, rows]),
      [["lines", 1]],
    );
    assert.deepEqual(weeksOf(w, kept.id), [W50]);
    value(await purge(w.store, name, { form: "whole" }));
    assert.ok(lastWholePurge(w.given.store) !== null);
    assert.deepEqual(weeksOf(w, kept.id), []);
    assert.equal(await armWeeklySeal(w.network), null);
    const again = create(w, "note");
    await mondayAfter(w, 2);
    await run(w);
    assert.deepEqual(weeksOf(w, again.id), ["2026-W51"]);
  },

  // canon:aqe6nw — What a consumer costs a team
  "a wake reads one row of each feed at most, and stops at the first change once every ended week is closed": async (
    state,
    env,
  ) => {
    const cursors: SqlStorageCursor<Record<string, SqlStorageValue>>[] = [];
    const sql = new Proxy(state.storage.sql, {
      get: (target, key) => {
        const member = Reflect.get(target, key) as unknown;
        if (typeof member !== "function") return member;
        if (key !== "exec") return member.bind(target) as unknown;
        return (...given: Parameters<SqlStorage["exec"]>) => {
          const cursor = target.exec(...given);
          cursors.push(cursor);
          return cursor;
        };
      },
    });
    const storage = new Proxy(state.storage, {
      get: (target, key) => {
        if (key === "sql") return sql;
        const member = Reflect.get(target, key) as unknown;
        return typeof member === "function" ? (member.bind(target) as unknown) : member;
      },
    });
    const w = await world(state, env, null, storage);
    const projects = Array.from({ length: 60 }, (_, n) => id(`PROJ-2026-${String(n).padStart(16, "0")}`));
    w.now.projects = [LEASE, ...projects];
    const wake = async () => {
      cursors.length = 0;
      await armWeeklySeal(w.network);
      return { statements: cursors.length, rows: cursors.reduce((sum, one) => sum + one.rowsRead, 0) };
    };
    const idle = await wake();
    create(w, "note");
    await mondayAfter(w, 1);
    await run(w);
    create(w, "question");
    const early = await wake();
    assert.ok(early.statements < idle.statements / 3, `${early.statements} against ${idle.statements}`);
    // However many changes wait to be read, a wake reads the first.
    const busy = () => {
      for (let i = 0; i < 50; i++) create(w, "question");
      for (let i = 0; i < 50; i++) create(w, "note", { in: projects[59] ?? LEASE });
    };
    busy();
    assert.deepEqual(await wake(), early);

    // A later week has ended since the last one closed: every feed is asked, and one row of each read.
    await run(w);
    await mondayAfter(w, 2);
    await run(w);
    w.now.at += WEEK;
    create(w, "question");
    create(w, "note", { in: projects[59] ?? LEASE });
    const since = await wake();
    assert.ok(since.statements > idle.statements / 2, `${since.statements} against ${idle.statements}`);
    busy();
    assert.deepEqual(await wake(), since);
  },

  "an op or a consumer that cannot be registered is refused, with the kernel that refused it": async (state, env) => {
    const { given } = await bound(state, env);
    value(startNetwork(given));
    refused(startNetwork(given), { kernel: "kernel-ops", kernelCode: "op_name_taken" });
  },
  "a consumer's name already taken is refused": async (state, env) => {
    const { given } = await bound(state, env);
    const taken = { name: "weekly-seal", phase: value(parsePhase(1)), wake: () => null, due: () => null };
    const run = async () => ({ endedRows: false });
    value(registerConsumer(given.scheduler, { ...taken, run, holdsItself: false }));
    refused(startNetwork(given), { kernel: "kernel-scheduler", kernelCode: "consumer_name_taken" });
  },

  "a handle that is not network's is a defect": async (state, env) => {
    const w = await world(state, env);
    assert.throws(() => sealHealth({} as typeof w.network), TypeError);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "the lines gathered before a record could belong to several projects are read on after": async (state) => {
    const steady = { fill: (into: Uint8Array) => void crypto.getRandomValues(into) };
    const opened = () => value(openStore(state.storage, value(parseStoreName("team")), { now: () => MONDAY }, steady));
    const first = value(declareTable({ ...GATHERED, migrations: GATHERED.migrations.slice(0, 1) }));
    const tables = NETWORK_PACKAGE.tables.map((one) => (one === GATHERED ? first : one));
    value(
      transact(
        value(bindPackage(opened(), { ...NETWORK_PACKAGE, tables })),
        { producedBy: PRODUCED_BY, actor: SYSTEM },
        (tx) => {
          for (const [record, project] of [
            ["INQ-2026-0001-said", LEASE],
            ["INQ-2026-0002-awaited", null],
          ] as const)
            value(
              change(
                tx,
                sql`INSERT INTO ${first} (week, place, source, record, kind, project) VALUES (${W50}, ${"meaning"}, ${record}, ${record}, ${"itself"}, ${project})`,
              ),
            );
          return { ok: true as const, value: true };
        },
      ),
    );
    const after = value(bindPackage(opened(), NETWORK_PACKAGE));
    assert.deepEqual(
      value(read(after, sql`SELECT projects FROM ${GATHERED} ORDER BY record`)).map(({ projects }) => projects),
      [JSON.stringify([LEASE]), null],
    );
  },
});
