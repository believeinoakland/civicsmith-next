// Limiting material to a project that the caller only reads, as an administrator does who hasn't joined it: it would go
// out of their own sight, so it is refused as for a project they don't see.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holdingOf, judgeFiling, limitDocuments } from "../../contract.ts";
import { codeOf, DUES, given, started, TIPS, value } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "material is limited, as it is filed and later, to projects that the caller has joined": async (state, env) => {
    const w = await started(state, env);
    const { document } = await w.captured("bo", "notes", given());
    const bo = await w.as("bo");
    const sight = { projects: [TIPS, DUES], skeleton: [], administers: true, readsOnly: [DUES] };
    const reads: CallContext = { ...bo, sight };
    const filed = (limitedTo: readonly Id<string>[]) => codeOf(judgeFiling(w.hold, reads, given({ limitedTo })));
    assert.deepEqual(
      [filed([TIPS]), filed([DUES]), filed([TIPS, DUES])],
      [undefined, "restriction_unseen", "restriction_unseen"],
    );
    const limit = (projects: readonly Id<string>[]) =>
      w.act(reads, (tx) => limitDocuments(w.hold, tx, reads, [document], projects, "Told in confidence."));
    assert.equal(codeOf(limit([TIPS, DUES])), "restriction_unseen");
    assert.equal(holdingOf(w.hold, document).limitedTo, null);
    value(limit([TIPS]));
    assert.deepEqual(holdingOf(w.hold, document).limitedTo, [TIPS]);
  },
});
