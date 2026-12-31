// A name that is no project's, as a screen asks by where its address names none.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, member, project, TIPS } from "@civicsmith/world";
import { gate, projectBar } from "../../contract.ts";
import { aboveOf, stancesOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a name that is no project's is absent, and the scope of none is opened by it": async (state, env) => {
    const w = world(state, env, { members: { ann: member() }, projects: { [TIPS]: project(["ann"]) } });
    const ann = await w.as("ann");
    const { asked } = aboveOf(w);
    asked.clear();
    for (const named of ["", 7, id("PROJ-2026-zzzzzzzzzzzzzzzz")])
      assert.deepEqual(gate(stancesOf(w), ann, named), { ok: false, code: "project_absent" });
    assert.equal(await w.refused("ann", projectBar, { project: "", after: null, limit: 10 }), "project_absent");
    assert.deepEqual([...asked], []);
    assert.equal(gate(stancesOf(w), ann, TIPS).ok, true);
    assert.deepEqual([...asked], [TIPS]);
  },
});
