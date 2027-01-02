// Whether a pair with a limited side is handed to a run over its project by who joined that, by who only reads it, and by
// a call that doesn't see it, for which the run's own sight is asked all the same.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { MINE, PARA, world } from "./support.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "a pair with a limited side is there for a run over its project, and not for one by who only reads that": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [paid, owes] = [await w.read("The pier office paid.\n"), await w.read("The pier office owes.\n")];
    await w.limit(paid, [MINE]);
    const question = await w.open("Did it pay?", { project: MINE });
    await w.cite(question, { document: paid, place: PARA(0) });
    await w.cite(question, { document: owes, place: PARA(0) }, { role: "cuts_against" });
    await w.settle();
    const pair = { key: "opposite_roles", a: await w.passage(paid, 0), b: await w.passage(owes, 0) } as const;
    const ann = await w.as("ann");
    const seeing = (sight: Partial<CallContext["sight"]>) => ({ ...ann, sight: { ...ann.sight, ...sight } });
    const may = [ann, seeing({ readsOnly: [MINE] }), seeing({ projects: [] })].map((ctx) =>
      C.mayHandOver(w.acts, ctx, MINE, { pairs: [pair] }),
    );
    assert.deepEqual(await Promise.all(may), [true, false, true]);
  },
});
