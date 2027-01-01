// A duty from a section of a standard that can be read only on the spot: once a paper that everybody may see shows that the
// standard had ended before the duty was set running, a finding on it earns nothing by it, as of any other law.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { begin } from "./duty.ts";

const detail = { designation: "PC 9", edition: "2020", editionDate: null, access: "reading_room", target: null };

export const Cases = casesObject({
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a duty from a section of a standard that is sold counts for nothing once an open paper shows that the standard had ended first":
    async (state, env) => {
      const t = await begin(state, env, { kind: "standard", citation: "PC 9-2020", detail });
      const finding = await t.citedOn("Was the lease posted?");
      const before = await t.read(finding);
      assert.deepEqual([before[1], before[2]], [before[0], before[0]]);
      const open = await t.says("2026-10-15");
      assert.deepEqual((await t.told(finding)).days, [[["gone", open]], [["gone", open]], [["gone", open]]]);
      const after = await t.read(finding);
      assert.deepEqual([after[1], after[2]], [after[0], after[0]]);
      assert.notDeepEqual(after[0], before[0]);
    },
});
