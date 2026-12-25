// Which AIs the team and a project allow, what is kept away and why, re-tests, and the record of each change.
import assert from "node:assert/strict";
import { agreeOwner, leaveAsOwner, type Remark } from "@civicsmith/kernel-authority";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aiCatalog,
  allowAis,
  type ChangesFrom,
  keepFromAi,
  keptFromAi,
  switchRetests,
  writeCheck,
} from "../../contract.ts";
import { from, LARGE, SMALL } from "./lists.ts";
import { actor, at, MINUTE, refusedWith, value, world } from "./support.ts";

const TEAM = { kind: "team" } as const;

export const Cases = casesObject({
  // canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
  "a project allows only what the team does, and what the team takes away is gone from it": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const it = { kind: "project", project } as const;
    refusedWith(await w.act(ann, allowAis, { for: TEAM, ais: [LARGE] }), "not_an_administrator");
    refusedWith(await w.act(w.fay, allowAis, { for: it, ais: null }), "not_a_participant");
    refusedWith(await w.act(w.fay, allowAis, { for: TEAM, ais: [from<typeof LARGE>("nobody's")] }), "ai_unknown");
    await w.done(w.fay, allowAis, { for: TEAM, ais: [LARGE] });
    refusedWith(await w.act(ann, allowAis, { for: it, ais: [SMALL] }), "not_allowed_above");
    await w.done(w.fay, allowAis, { for: TEAM, ais: [LARGE, SMALL] });
    assert.deepEqual(await w.done(ann, allowAis, { for: it, ais: [SMALL, SMALL] }), { ais: [SMALL] });
    await w.done(w.fay, allowAis, { for: TEAM, ais: [LARGE] });
    assert.deepEqual([w.held.now().allowed(project), w.held.now().allowed(null)], [[], [LARGE]]);
    const { entries } = await w.look(ann, aiCatalog, { project });
    assert.deepEqual(entries.find((entry) => entry.ai.ai === LARGE)?.notOffered.ask, [
      { why: "not_allowed", by: "project" },
    ]);
  },

  // canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
  "an owner who left while the first list was waited for allows nothing": async (state) => {
    const w = await world(state);
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    const project = await w.project(ann, "The Harbor");
    await w.join(project, ann, "bob", bob);
    await w.done(ann, agreeOwner, { project, member: actor("bob"), reason: "We share it" as Remark });
    w.accounts.settling = async () => {
      await w.done(ann, leaveAsOwner, { project });
    };
    refusedWith(await w.act(ann, allowAis, { for: { kind: "project", project }, ais: [LARGE] }), "not_a_participant");
    assert.equal(w.held.now().allowed(project), null);
  },

  // canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
  "keeping away needs a reason, and every member sees who did it, when and why": async (state) => {
    const w = await world(state);
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    const keep = (session: string, change: object = {}) =>
      w.act(session, keepFromAi, { what: TEAM, on: true, reason: "Sources asked", ...change } as never);
    assert.deepEqual(w.kept(), { team: false, projects: [] });
    refusedWith(await keep(ann), "not_an_administrator");
    for (const reason of [null, " ", "r".repeat(2001)]) refusedWith(await keep(w.fay, { reason }), "reason_missing");
    value(await keep(w.fay));
    const kept = { on: true, by: "fay", at: at(w.now()), reason: "Sources asked" };
    assert.deepEqual(await w.look(bob, keptFromAi, { project: null }), kept);
    assert.deepEqual(w.held.now().keptAway(TEAM), kept);
    value(await keep(w.fay, { on: false, reason: null }));
    assert.equal((await w.look(bob, keptFromAi, { project: null })).on, false);

    const project = await w.project(ann, "The Harbor");
    value(await keep(ann, { what: { kind: "project", project } }));
    assert.equal((await w.look(ann, keptFromAi, { project })).by, "ann");
    refusedWith(await w.act(bob, keptFromAi, { project }), "not_a_participant");
    refusedWith(await w.act(bob, keptFromAi, { project: from<typeof project>("PROJ-2026-none") }), "project_absent");
    await w.join(project, ann, "bob", bob);
    refusedWith(await keep(bob, { what: { kind: "project", project } }), "not_an_owner");
    // Every assistant's call is refused by what is registered with authority.
    const bearer = await w.assistant(ann);
    value(await keep(w.fay));
    await assert.rejects(w.admit(bearer), /team_kept_away/);
    // One that no more reads is not taken as "no".
    w.spoil();
    assert.equal(w.kept(), null);
  },

  // canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
  "re-testing is on until an administrator switches it off, and it is known since when": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    refusedWith(await w.act(ann, switchRetests, { on: false }), "not_an_administrator");
    assert.equal(w.held.now().retestsOffSince, null);
    await w.done(w.fay, switchRetests, { on: false });
    assert.equal(w.held.now().retestsOffSince, at(w.now()));
    await w.done(w.fay, switchRetests, { on: true });
    assert.equal(w.held.now().retestsOffSince, null);
  },

  // canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
  "an owner's changes are answered from the newest, from an instant or after one of them, those of one instant by when they were written":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const project = await w.project(ann, "The Harbor");
      const start = at(w.now());
      await w.done(w.fay, allowAis, { for: TEAM, ais: [LARGE] });
      await w.done(w.fay, switchRetests, { on: false });
      await w.done(ann, allowAis, { for: { kind: "project", project }, ais: [] });
      w.pass(MINUTE);
      await w.done(w.fay, writeCheck, { words: "It is ours." });
      const changes = (since: ChangesFrom, limit = 9) => w.held.changes(TEAM, since, limit);
      const what = (since: ChangesFrom, limit?: number) => changes(since, limit)?.map((one) => one.what);
      assert.deepEqual(what("newest"), ["check_written", "retests_switched", "allowed"]);
      assert.deepEqual(what("newest", 1), ["check_written"]);
      assert.deepEqual(what({ noLaterThan: start }), ["retests_switched", "allowed"]);
      const [, second] = changes("newest") ?? [];
      assert.deepEqual([second?.by, second?.at, second?.set], ["fay", start, { on: false }]);
      assert.deepEqual(what({ after: String(second?.change) }), ["allowed"]);
      const theirs = { kind: "project", project } as const;
      assert.deepEqual(
        w.held.changes(theirs, "newest", 9)?.map((one) => [one.what, one.by]),
        [["allowed", "ann"]],
      );
      assert.equal(w.held.changes(theirs, { after: String(second?.change) }, 9), null);
      assert.deepEqual(w.held.changes({ kind: "member", member: actor("ann") }, "newest", 9), []);
    },
});
