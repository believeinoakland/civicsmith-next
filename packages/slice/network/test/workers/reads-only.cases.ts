// That a week waits for a record is told only to whoever sees the record: not to who only reads the project that it is
// limited to in confidence.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { weeksToOpen } from "../../contract.ts";
import { create, DAY, LEASE, mondayAfter, run, world } from "./support.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "a week that waits for what is limited to a project isn't said to wait to who only reads that project": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const mine = create(w, "note");
    await mondayAfter(w, 1);
    await run(w);
    w.now.at += DAY;
    create(w, "paper", { restrictedTo: [LEASE], focus: "unknown" });
    await mondayAfter(w, 2);
    const { ana } = w.ctx;
    const reads = { ...ana, sight: { ...ana.sight, readsOnly: [LEASE] } };
    const told = () => [ana, reads].map((ctx) => weeksToOpen(w.network, ctx, LEASE, [mine.id]));
    const each = [
      { weeks: ["2026-W50"], through: "2026-W50" },
      { weeks: ["2026-W50"], through: "2026-W51" },
    ];
    assert.deepEqual(told(), each, "before the week is looked at");
    await run(w);
    assert.deepEqual(told(), each, "and after");
  },
});
