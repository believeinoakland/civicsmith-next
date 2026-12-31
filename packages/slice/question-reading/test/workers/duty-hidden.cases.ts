// What a paper limited to another project does to a duty that a finding rests on: each is told of it by what they may
// see, and the letters are the same for all. Ann works in every project, Cy in the second alone, and Bo not in it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "./callers.ts";
import { begin } from "./duty.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "that a duty moved is told to each from the day on which it did for them, and to nobody else": async (state, env) => {
    const t = await begin(state, env);
    const early = await t.citedOn("Was the lease posted?");
    assert.deepEqual((await t.told(early)).days, [[], [], []]);

    const hidden = await t.says("2026-11-15", DUES);
    assert.deepEqual((await t.told(early)).days, [[["occurrence_moved", hidden]], [], [["occurrence_moved", hidden]]]);
    // A leg written now stands on what Ann and Cy already know, and what Bo doesn't.
    const between = await t.citedOn("Was the notice posted?");
    assert.deepEqual((await t.told(between)).days, [[], [], []]);

    const open = await t.says("2026-11-15");
    assert.notEqual(open, hidden);
    const now = await t.told(early);
    assert.deepEqual(now.days, [
      [["occurrence_moved", hidden]],
      [["occurrence_moved", open]],
      [["occurrence_moved", hidden]],
    ]);
    assert.equal(now.moves[0], now.moves[2]);
    assert.notEqual(now.moves[0], now.moves[1]);
    assert.deepEqual((await t.told(between)).days, [[], [["occurrence_moved", open]], []]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a duty that only a hidden paper takes away is gone to who may see that, may be cited by who can't, and counts the same for all":
    async (state, env) => {
      const t = await begin(state, env);
      const finding = await t.citedOn("Was the lease posted?");
      const before = await t.read(finding);
      assert.deepEqual(before[0], before[1]);

      const hidden = await t.says("2026-10-15", DUES);
      assert.deepEqual((await t.told(finding)).days, [[["gone", hidden]], [], [["gone", hidden]]]);
      assert.deepEqual(await t.read(finding), before);
      const other = await t.held((await t.asked("Was the notice posted?")).id, "bo");
      const [ann, bo] = [
        await t.judged(other, t.cites(t.target), false, "ann"),
        await t.judged(other, t.cites(t.target), false, "bo"),
      ];
      assert.deepEqual([ann.ok ? null : ann.code, bo.ok], ["target_unknown", true]);

      const open = await t.says("2026-10-15");
      assert.deepEqual((await t.told(finding)).days, [[["gone", hidden]], [["gone", open]], [["gone", hidden]]]);
      const after = await t.read(finding);
      assert.deepEqual([after[0], after[2]], [after[1], after[1]]);
      assert.notDeepEqual(after, before);
    },
});
