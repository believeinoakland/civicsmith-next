// What a signer is told a case would open, and what administrators are told when the seals fall behind.
import assert from "node:assert/strict";
import type { Id, TeamSlug } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { armWeeklySeal, SEAL_LATE_DAYS, weeksToOpen } from "../../contract.ts";
import {
  comment,
  create,
  DAY,
  DREDGING,
  dropDerived,
  HIDDEN,
  health,
  id,
  LEASE,
  MONDAY,
  mondayAfter,
  run,
  WEEK,
  type World,
  world,
} from "./support.ts";

const NOTHING = { weeks: [], through: null };
const told = (w: World, named: readonly Id<string>[], project = LEASE) =>
  weeksToOpen(w.network, w.ctx.ana, project, named);
const late = (what: object | null) => ({ ok: true, value: { late: what } });

export const Cases = casesObject({
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "a member is told which weeks a case would open, and up to when that is known": async (state, env) => {
    const w = await world(state, env);
    const paper = create(w, "paper", { by: "scheduler" });
    create(w, "note", { cites: [paper.id] });
    assert.deepEqual(told(w, [paper.id]), { weeks: [], through: "2026-W49" }, "the present week has not ended");
    await mondayAfter(w, 1);
    assert.deepEqual(told(w, [paper.id]), { weeks: [], through: "2026-W49" }, "it ended and waits to be sealed");
    await run(w);
    create(w, "note", { cites: [paper.id] });
    await mondayAfter(w, 2);
    assert.deepEqual(told(w, [paper.id]), { weeks: ["2026-W50"], through: "2026-W50" });
    await run(w);
    assert.deepEqual(told(w, [paper.id, paper.id]), { weeks: ["2026-W50", "2026-W51"], through: "2026-W51" });
    assert.deepEqual(told(w, []), { weeks: [], through: "2026-W51" });
    await mondayAfter(w, 6);
    assert.deepEqual(told(w, [paper.id]), { weeks: ["2026-W50", "2026-W51"], through: "2027-W02" });
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a project not seen in full answers as an id that names nothing, and so does any call but a member's own": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const paper = create(w, "paper", { by: "scheduler" });
    create(w, "note", { cites: [paper.id] });
    create(w, "note", { by: "bo", in: HIDDEN, cites: [paper.id] });
    await mondayAfter(w, 1);
    await run(w);
    const { ana, bo, admin, assistant, scheduler, operator } = w.ctx;
    const nowhere = id<string>("PROJ-2026-none000000000000");
    assert.deepEqual(weeksToOpen(w.network, ana, LEASE, [paper.id]).weeks, ["2026-W50"]);
    assert.deepEqual(weeksToOpen(w.network, ana, HIDDEN, [paper.id]), NOTHING);
    assert.deepEqual(weeksToOpen(w.network, ana, nowhere, [paper.id]), NOTHING);
    assert.deepEqual(weeksToOpen(w.network, bo, LEASE, [paper.id]), NOTHING, "he is only invited to it");
    for (const ctx of [admin, assistant, scheduler, operator])
      assert.deepEqual(weeksToOpen(w.network, ctx, LEASE, [paper.id]), NOTHING);
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a record the call does not see is answered as one that is absent": async (state, env) => {
    const w = await world(state, env);
    const kept = create(w, "paper", { by: "bo", restrictedTo: [HIDDEN], focus: LEASE });
    const mine = create(w, "note");
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(told(w, [kept.id]), told(w, [id("INFO-2026-9999-no-such")]));
    assert.deepEqual(told(w, [mine.id]).weeks, ["2026-W50"], "one of the project's own is seen");
  },

  // canon:m3nb22 — A count is a disclosure
  "a week that waits only for what the call does not see is not said to wait": async (state, env) => {
    const w = await world(state, env);
    const mine = create(w, "note");
    create(w, "note", { by: "bo", in: HIDDEN });
    await mondayAfter(w, 1);
    await run(w);
    const quiet = told(w, [mine.id]);
    // The hidden project works on, and a record kept to it has a focus nobody can say.
    w.now.at += DAY;
    create(w, "note", { by: "bo", in: HIDDEN });
    create(w, "paper", { by: "bo", restrictedTo: [HIDDEN], focus: "unknown" });
    await mondayAfter(w, 2);
    assert.deepEqual(told(w, [mine.id]), { ...quiet, through: "2026-W51" }, "before the week is looked at");
    await run(w);
    assert.deepEqual(health(w).unsealed, { week: "2026-W51", why: "focus_unsaid" });
    assert.deepEqual(told(w, [mine.id]), { ...quiet, through: "2026-W51" });
    const seen = weeksToOpen(w.network, w.ctx.bo, HIDDEN, []);
    assert.equal(seen.through, "2026-W50", "one who sees the record is told that the week waits");
  },

  // canon:m3nb22 — A count is a disclosure
  "later weeks held up by a week that waits for what the call does not see are told of as if nothing waited": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const mine = create(w, "note");
    const plan = create(w, "question", { focus: LEASE });
    const secret = create(w, "paper", { by: "bo", restrictedTo: [HIDDEN], focus: "unknown" });
    for (const week of [1, 2]) {
      w.now.at = MONDAY + week * WEEK + DAY;
      comment(w, mine);
      comment(w, plan);
    }
    // The first run comes late in the third week, so that week ends while the first still waits.
    w.now.at = MONDAY + 2 * WEEK + 6 * DAY;
    await armWeeklySeal(w.network);
    await run(w);
    assert.deepEqual(health(w).unsealed, { week: "2026-W50", why: "focus_unsaid" });
    const all = ["2026-W50", "2026-W51", "2026-W52"];
    for (const one of [mine, plan]) assert.deepEqual(told(w, [one.id]), { weeks: all.slice(0, 2), through: all[1] });
    for (;;) {
      const { next } = await run(w);
      assert.ok(next !== null && Date.parse(next) <= MONDAY + 3 * WEEK, "it looks again as the week ends");
      w.now.at = Date.parse(next);
      if (w.now.at === MONDAY + 3 * WEEK) break;
    }
    await run(w);
    assert.equal(health(w).unsealed?.week, "2026-W50");
    for (const one of [mine, plan]) assert.deepEqual(told(w, [one.id]), { weeks: all, through: all[2] });
    assert.equal(w.now.asked.length, 0);
    // Said at last, each week is sealed with its own work.
    w.now.focus.set(secret.id, HIDDEN);
    w.now.at += DAY;
    await run(w);
    assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: null });
    assert.equal(w.now.asked.length, 3);
    for (const one of [mine, plan]) assert.deepEqual(told(w, [one.id]), { weeks: all, through: all[2] });
  },

  "a week gathered and not sealed for want of the team's slug is said to wait, only where the call sees its work":
    async (state, env) => {
      const w = await world(state, env);
      const mine = create(w, "note");
      w.now.team = null;
      await mondayAfter(w, 1);
      const { next } = await run(w);
      assert.deepEqual(health(w).unsealed, { week: "2026-W50", why: "team_unrecorded" });
      assert.deepEqual(told(w, [mine.id]), { weeks: [], through: "2026-W49" });
      assert.deepEqual(told(w, [mine.id], DREDGING), { weeks: [], through: "2026-W50" });
      w.now.team = "harbor-watch" as TeamSlug;
      w.now.at = Date.parse(next ?? "");
      await run(w);
      assert.deepEqual(told(w, [mine.id]), { weeks: ["2026-W50"], through: "2026-W50" });
    },

  "a week gathered and not sealed for want of an unseen record is told of with its lines": async (state, env) => {
    const w = await world(state, env);
    const mine = create(w, "note");
    create(w, "paper", { by: "bo", restrictedTo: [HIDDEN], focus: "unknown" });
    await mondayAfter(w, 1);
    await run(w);
    assert.equal(health(w).unsealed?.why, "focus_unsaid");
    assert.deepEqual(told(w, [mine.id]), { weeks: ["2026-W50"], through: "2026-W50" });
  },

  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  "administrators are told that a week is long without its proof, and what is in the way": async (state, env) => {
    const w = await world(state, env);
    create(w, "note", { by: "bo", in: HIDDEN });
    w.now.answering = "not_reached";
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(await w.behind("admin"), late(null));
    w.now.at = MONDAY + WEEK + SEAL_LATE_DAYS * DAY + 1;
    assert.deepEqual(await w.behind("admin"), late(null), "the day its days run out would say which week it was");
    w.now.at = Date.UTC(2027, 0, 1) - 1;
    assert.deepEqual(await w.behind("admin"), late(null));
    w.now.at += 1;
    assert.deepEqual(await w.behind("admin"), late({ lacks: "timestamp", why: "not_reached" }));
    w.now.answering = "good";
    await armWeeklySeal(w.network);
    await run(w);
    assert.deepEqual(await w.behind("admin"), late(null));

    create(w, "note", { in: DREDGING });
    w.now.at = Date.UTC(2027, 1, 1) - 1;
    assert.deepEqual(await w.behind("admin"), late(null));
    w.now.at += 1;
    assert.deepEqual(await w.behind("admin"), late({ lacks: "seal", why: null }), "no run has tried it");
    w.now.projects = null;
    await armWeeklySeal(w.network);
    await run(w);
    assert.deepEqual(await w.behind("admin"), late({ lacks: "seal", why: "projects_unread" }));
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy made from an export no week already sealed is told of as unsealed": async (state, env) => {
    let w = await world(state, env);
    create(w, "note");
    create(w, "question", { focus: LEASE });
    await mondayAfter(w, 1);
    await run(w);
    w.now.at += (SEAL_LATE_DAYS + 6) * DAY;
    await run(w);
    dropDerived(w);
    w = await world(state, env, w);
    assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: null });
    assert.deepEqual(await w.behind("admin"), late(null));
    // What waits there is the last ended week, never the one sealed.
    w.now.projects = null;
    await armWeeklySeal(w.network);
    await run(w);
    assert.deepEqual(health(w).unsealed, { week: "2026-W52", why: "projects_unread" });
  },

  // canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
  "nobody but an administrator in their own session is answered, late or not": async (state, env) => {
    const w = await world(state, env);
    create(w, "note");
    const refusals = async () => [await w.behind("ana"), await w.behind("assistant"), await w.behind("operator")];
    const before = await refusals();
    assert.deepEqual(before[0], { ok: false, code: "not_an_administrator" });
    assert.deepEqual(
      before.slice(1).map((one) => (one as { code: string }).code),
      ["class_refused", "class_refused"],
    );
    w.now.at += 5 * WEEK;
    assert.deepEqual(await refusals(), before);
  },
});
