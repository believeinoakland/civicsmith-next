// What a leg on a paper that is gone tells somebody who only reads the project that it was limited to.
import assert from "node:assert/strict";
import type { LegTarget } from "@civicsmith/slice-basis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { limitSeen, targetsSeen } from "../../contract.ts";
import { DUES, TIPS, world } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "a leg on a paper that is gone is withheld from who only reads its project": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document([TIPS]);
    const target = { kind: "content", document, address: {} } as unknown as LegTarget;
    const stood = { limited: [TIPS], startedBy: null, cited: null, through: [], compared: null };
    const bo = await w.as("bo");
    const reads = { ...bo, sight: { ...bo.sight, readsOnly: [TIPS] } };
    await w.remove(document);
    const seen = [bo, reads].map((ctx) => targetsSeen(w.held, ctx, [{ target, stood }])[0]);
    assert.deepEqual(seen, ["seen", "withheld"]);
    assert.deepEqual(
      [[TIPS], [TIPS, DUES], null].map((limited) => limitSeen(reads, limited)),
      [false, false, true],
    );
    const both = { ...reads, sight: { ...reads.sight, projects: [TIPS, DUES] } };
    assert.equal(limitSeen(both, [TIPS, DUES]), true, "by the other, which they have joined");
  },
});
