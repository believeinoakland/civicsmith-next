// Who may see a thing that a hypothesis names once it is gone: of what was limited to a project in confidence, whoever
// joined that project; of the project's own work, whoever reads it too.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { Look, type Named } from "../../src/named.ts";
import { State } from "../../src/state.ts";
import { row, rowsOf, understandingOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  "what is gone is seen by who only reads its project where it was that project's work, and not where it was confided":
    async (state, env) => {
      const w = world(state, env);
      const own = State.of(understandingOf(w));
      const look = (ctx: CallContext) => new Look(own, ctx);
      const ann = await w.as("ann");
      const [bo, dee] = [await w.as("bo"), await w.as("dee")];
      const reads = { ...bo, sight: { ...bo.sight, readsOnly: [TIPS] } };
      const { document: confided } = await bring(w, "The Board approved the lease.\n");
      await limit(w, confided, [TIPS]);
      const { document: open } = await bring(w, "The Board met.\n");
      const paid = row(w, "paid", [[TIPS]]);
      const both = row(w, "both", [[TIPS, DUES]]);

      const name = (record: string, ctx = bo) => look(ctx).name({ record }) ?? assert.fail(`${record} isn't seen`);
      const [paper, rested] = [name(confided), name(paid)];
      assert.deepEqual([paper.limited, rested.limited], [null, [[TIPS]]]);
      // One that rests on two projects is named with both, though one of them is only read.
      const readsDues = { ...ann, sight: { ...ann.sight, projects: [TIPS, DUES], readsOnly: [DUES] } };
      assert.deepEqual(name(both, readsDues).limited, [[TIPS, DUES]]);

      for (const document of [confided, open])
        await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "Not ours." });
      await w.settle();
      rowsOf(w).delete(paid);
      // As what was kept in a project's own scope is named.
      const work: Named = { held: "bundle", record: open, address: null, limited: [[TIPS]] };
      const seen = (one: Named) => [bo, reads, dee].map((ctx) => look(ctx).sees(one));
      assert.deepEqual([paper, rested, work].map(seen), [
        [true, false, false],
        [true, false, false],
        [true, true, false],
      ]);
    },
});
