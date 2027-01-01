// A later version of a rule that had ended by the day of an act: that is what lets the older one decide, so what tells it is
// among the papers that the answer rests on, though the answer names neither.
import assert from "node:assert/strict";
import { roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { stoodFor } from "../../contract.ts";
import { begun, declared, expunge } from "./support.ts";
import { answersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:tnxf4b — The removal of cited material is never silent
  "what ended a version that began since is among the papers that say how the older one stood, and so are that one's own; none of a version that begins after the act is":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const citation = "P.E.B.L. § 42";
      const version = async (from: string) => {
        const { document } = await bring(w, `${citation}, as of ${from}: a port posts its tolls.`);
        const norm = await declared(w, document, from, undefined, citation);
        return { norm, document: String(document) };
      };
      const older = await version("2019-05-01");
      const newer = await version("2026-01-01");
      const later = await version("2026-06-01");
      const { document } = await bring(w, "Order 42: the version of 1 January 2026 is repealed from 1 February 2026.");
      const order = await declared(w, document, "2019-05-01", undefined, "Order 42");
      const relation = {
        kind: roleKinds(normsOf(w)).repeals,
        ...{
          from: { norm: order, path: null },
          to: { norm: newer.norm, path: null },
          effective: { date: "2026-02-01" },
        },
        ...{ cites: { document, extent: paragraph(0) }, detail: null, reason: "It says so.", proposal: null },
      };
      value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
      const stood = () => {
        const of = { ...act, norm: older.norm } as Parameters<typeof stoodFor>[1];
        const { inForce, rests } = stoodFor(answersOf(w), of, null, null) ?? assert.fail("it is held");
        const holds = [document, newer.document, later.document].map((one) => rests.map(String).includes(one));
        return { inForce, holds };
      };
      assert.deepEqual(stood(), { inForce: { reads: "yes" }, holds: [true, true, false] });
      await expunge(w, document);
      await w.settle();
      assert.deepEqual(stood().inForce, { reads: "not_known", why: "versionsCover" });
    },
});
