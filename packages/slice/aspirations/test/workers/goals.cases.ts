// Goals, the objectives that serve them, and what pursuing an aspiration left.
import assert from "node:assert/strict";
import { decideNoticed, noticedFindings, registerNoticedSource } from "@civicsmith/slice-understanding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, TIPS, value } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  closeGoal,
  goalOf,
  goals,
  linkObjective,
  type PursuitEntry,
  pursuit,
  readGoal,
  recordDeadEnd,
  registerPursuitSource,
  retireAspiration,
  reviseAspiration,
  reviseGoal,
} from "../../contract.ts";
import { aimed, aspired, aspiringOf, say, understandingOf, world } from "./world.ts";

const TEAM = { of: "team" } as const;

export const Cases = casesObject({
  // canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
  // canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
  "a goal is revised and linked while it is open, closed once, and keeps what served it": async (state, env) => {
    const w = world(state, env);
    const first = await aimed(w, "Every tap tested.", null, "bo");
    const { goal } = first;
    const again = { goal, bounds: say("By June."), reason: say("Clearer."), acknowledged: [] };
    w.clock.advance(1000);
    const was = first.statement.act;
    const revised = await w.done("cy", reviseGoal, { ...again, statement: say("Every tap tested twice."), was });
    assert.deepEqual(
      [revised.goal.statement.words, revised.goal.bounds.words],
      ["Every tap tested twice.", "By June."],
    );
    assert.equal(await w.refused("bo", reviseGoal, { ...again, statement: say("Taps."), was }), "moved");
    const link = { goal, project: TIPS, serves: true, why: say("We test them.") };
    assert.equal(await w.refused("bo", linkObjective, { ...link, serves: false }), "link_unchanged");
    assert.equal(await w.refused("cy", linkObjective, link), "not_a_participant");
    w.clock.advance(1000);
    const linked = await w.done("bo", linkObjective, link);
    assert.deepEqual(
      linked.goal.objectives.map((one) => [one.project, one.by, one.why?.words]),
      [[TIPS, "bo", "We test them."]],
    );
    // No link moves the goal's own date.
    assert.equal(linked.goal.changedAt, revised.goal.changedAt);
    assert.equal(await w.refused("bo", linkObjective, link), "link_unchanged");
    await w.done("bo", linkObjective, { ...link, serves: false, why: null });
    assert.deepEqual((await w.done("dee", readGoal, { goal })).goal.objectives, []);
    await w.done("bo", linkObjective, { ...link, why: null });
    const closed = await w.done("cy", closeGoal, { goal, reason: say("All are tested.") });
    assert.deepEqual([closed.goal.state, closed.goal.closed?.why.words], ["closed", "All are tested."]);
    assert.deepEqual(
      closed.goal.objectives.map((one) => one.project),
      [TIPS],
    );
    const act = closed.goal.statement.act;
    assert.equal(await w.refused("bo", linkObjective, { ...link, serves: false }), "goal_closed");
    assert.equal(await w.refused("bo", reviseGoal, { ...again, statement: say("More."), was: act }), "goal_closed");
    assert.equal(await w.refused("bo", closeGoal, { goal, reason: say("Again.") }), "goal_closed");
    const second = await aimed(w, "Every well tested.");
    const page = { under: null, state: null, after: null, limit: 1 };
    const one = await w.done("dee", goals, page);
    const two = await w.done("dee", goals, { ...page, after: one.next });
    assert.deepEqual(
      [...one.items, ...two.items].map((held) => held.goal),
      [second.goal, goal],
    );
    assert.equal(two.next, null);
    assert.deepEqual(
      (await w.done("dee", goals, { ...page, state: "open" })).items.map((held) => held.goal),
      [second.goal],
    );
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what a hidden project does leaves every answer to an outsider as it was": async (state, env) => {
    const w = world(state, env);
    const team = await aspired(w, TEAM, "Clean water.");
    const hidden = await aspired(w, { of: "project", project: MINE }, "Find the land deal.");
    const { goal } = await aimed(w, "Every tap tested.", team.aspiration, "bo");
    const quiet = await aimed(w, "Read the deeds.", hidden.aspiration);
    const listed = { under: null, state: null, after: null, limit: 50 };
    const left = { aspiration: team.aspiration, after: null, limit: 50 };
    const everything = async (who: string) => [
      await w.done(who, goals, listed),
      await w.done(who, readGoal, { goal }),
      goalOf(aspiringOf(w), await w.as(who), goal),
      await w.done(who, pursuit, left),
    ];
    const before = [await everything("bo"), await everything("ann")];
    w.clock.advance(1000);
    await w.done("ann", linkObjective, { goal, project: MINE, serves: true, why: say("Quietly.") });
    await w.done("ann", recordDeadEnd, { aspiration: team.aspiration, project: MINE, note: say("Sealed.") });
    assert.deepEqual(await everything("bo"), before[0]);
    assert.notDeepEqual(await everything("ann"), before[1]);
    // What a goal is under is told only to whoever may see that; to the others it is as one under none.
    assert.equal((await w.done("bo", readGoal, { goal: quiet.goal })).goal.under, null);
    assert.equal((await w.done("ann", readGoal, { goal: quiet.goal })).goal.under, hidden.aspiration);
    const asked = { ...listed, under: hidden.aspiration };
    assert.equal(await w.refused("bo", goals, asked), "aspiration_unknown");
    assert.equal(
      await w.refused("bo", linkObjective, { goal, project: MINE, serves: true, why: null }),
      "project_absent",
    );
  },

  // canon:z0917b — Pursuit record
  // canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "the pursuit record holds all that was left, page by page, and survives an objective taken off and a retirement":
    async (state, env) => {
      const w = world(state, env);
      const aspiring = aspiringOf(w);
      const board = await entity(w, "body", "The Water Board");
      const check = {
        check: "late-tests",
        version: 1,
        instances: [{ subject: null, rests: [id(board)], at: null, removed: [] }],
        more: false,
        derivation: "tests later than their day",
        denominator: null,
        falseAlarms: null,
        grade: null,
        level: null,
      };
      value(
        registerNoticedSource(understandingOf(w), "tests", {
          findings: async (_ctx, { project }) => ({ items: [{ ...check, project }], next: null }),
          instances: async () => ({ items: check.instances, next: null }),
        }),
      );
      const sent: { at: string; project: string; of: string }[] = [];
      let isRead = true;
      value(
        registerPursuitSource(aspiring, "requests", async (_ctx, { projects, before, limit }) => {
          if (!isRead) return null;
          const found = sent
            .filter((one) => projects.includes(id(one.project)) && (before === null || one.at < before))
            .sort((a, b) => (a.at < b.at ? 1 : -1));
          const last = found[limit - 1]?.at;
          // None of one instant is parted from the others.
          return found
            .filter((one) => last === undefined || one.at >= last)
            .map((one) => ({ ...one, by: null, what: "request_made", source: "requests" }) as never);
        }),
      );
      assert.equal(registerPursuitSource(aspiring, "requests", async () => []).ok, false);

      const { aspiration, statement } = await aspired(w, TEAM, "Clean water.");
      const { goal } = await aimed(w, "Every tap tested.", aspiration, "bo");
      const link = { goal, project: TIPS, serves: true, why: null };
      await w.done("bo", linkObjective, link);
      const [found] = (await w.done("bo", noticedFindings, { project: TIPS, states: null, after: null, limit: 10 }))
        .items;
      assert.ok(found);
      const { finding } = found;
      for (const decide of ["adopted", "deferred"] as const)
        await w.done("bo", decideNoticed, { finding, project: TIPS, decide, reason: say("As we see it.") });
      const now = new Date(w.clock.now()).toISOString();
      for (const of of ["ACT-1", "ACT-2"]) sent.push({ at: now, project: TIPS, of });
      sent.push({ at: now, project: DUES, of: "ACT-3" });
      w.clock.advance(1000);
      await w.done("bo", recordDeadEnd, { aspiration, project: TIPS, note: say("The lab lost them.") });
      await w.done("bo", linkObjective, { ...link, serves: false });
      await w.done("ann", reviseAspiration, {
        aspiration,
        statement: say("Safe taps."),
        entities: [],
        progressions: [],
        reason: say("Clearer."),
        acknowledged: [],
        was: statement.act,
      });
      await w.done("bo", closeGoal, { goal, reason: say("Done.") });
      await w.done("ann", retireAspiration, { aspiration, taught: say("Labs lose things.") });

      const asked = { aspiration, after: null, limit: 50 };
      const what = (items: readonly PursuitEntry[]) => items.map((one) => one.what);
      const whole = (await w.done("bo", pursuit, asked)).items;
      assert.deepEqual(what(whole), [
        "retired",
        "goal_closed",
        "revised",
        "objective_unlinked",
        "dead_end",
        "objective_linked",
        "goal_opened",
        "declared",
        "finding_deferred",
        "finding_adopted",
        "request_made",
        "request_made",
      ]);
      // Entry by entry it is the same record, though many are of one instant.
      const read: PursuitEntry[] = [];
      let after: string | null = null;
      do {
        const page: { items: readonly PursuitEntry[]; next: string | null } = await w.done("bo", pursuit, {
          aspiration,
          after,
          limit: 1,
        });
        assert.equal(page.items.length, 1);
        read.push(...page.items);
        after = page.next;
      } while (after !== null);
      assert.deepEqual(read, whole);
      // Somebody who takes no part learns that the objective was linked, and nothing of the project's thinking.
      const outside = (await w.done("dee", pursuit, asked)).items;
      assert.deepEqual(
        what(outside).filter((one) => one.startsWith("finding") || one === "dead_end"),
        [],
      );
      assert.ok(what(outside).includes("objective_linked"));
      isRead = false;
      const partly = await w.done("bo", pursuit, asked);
      assert.deepEqual([partly.unread, what(partly.items).includes("request_made")], [["requests"], false]);
    },

  // canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
  "a page of a pursuit passes over nothing, though a source that told some can't be read by the next": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    let isRead = true;
    const { aspiration } = await aspired(w, TEAM, "Clean water.");
    const dead = (note: string) => w.done("bo", recordDeadEnd, { aspiration, project: null, note: say(note) });
    await dead("The first.");
    w.clock.advance(1000);
    const at = new Date(w.clock.now()).toISOString();
    await dead("The second.");
    value(
      registerPursuitSource(aspiringOf(w), "requests", async (_ctx, { before }) => {
        if (!isRead) return null;
        const made = { at, by: null, project: null, what: "request_made", of: "ACT-1", source: "requests" };
        return (before === null || at < before ? [made] : []) as never;
      }),
    );
    const paged = { aspiration, limit: 2 };
    const noteOf = (one: PursuitEntry) => (one.what === "dead_end" ? one.note.words : one.what);
    const first = await w.done("bo", pursuit, { ...paged, after: null });
    assert.deepEqual(first.items.map(noteOf), ["The second.", "request_made"]);
    isRead = false;
    const second = await w.done("bo", pursuit, { ...paged, after: first.next });
    assert.deepEqual([second.items.map(noteOf), second.next], [["The first.", "declared"], null]);
  },
});
